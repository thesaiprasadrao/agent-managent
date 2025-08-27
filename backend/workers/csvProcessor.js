const fs = require('fs');
const csv = require('csv-parser');
const Task = require('../models/Task');
const Job = require('../models/Job');
const ImportError = require('../models/ImportError');
const validateRow = (rowData, rowNumber) => {
  const errors = [];
  if (!rowData.FirstName || rowData.FirstName.trim() === '') {
    errors.push('FirstName is required');
  }
  if (!rowData.Phone || rowData.Phone.trim() === '') {
    errors.push('Phone is required');
  }
  if (rowData.FirstName && rowData.FirstName.trim().length > 50) {
    errors.push('FirstName cannot exceed 50 characters');
  }
  if (rowData.Phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = rowData.Phone.replace(/[\s\-\(\)]/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      errors.push('Phone number format is invalid');
    }
  }
  if (rowData.Notes && rowData.Notes.trim().length > 500) {
    errors.push('Notes cannot exceed 500 characters');
  }
  return {
    isValid: errors.length === 0,
    errors: errors,
    cleanData: {
      firstName: rowData.FirstName ? rowData.FirstName.trim() : '',
      phone: rowData.Phone ? rowData.Phone.replace(/[\s\-\(\)]/g, '') : '',
      notes: rowData.Notes ? rowData.Notes.trim() : ''
    }
  };
};
const processCSV = async (jobData) => {
  const { jobId, filePath, userId, totalRows } = jobData;
  try {
    console.log(`Starting CSV processing for job ${jobId}`);
    await Job.findOneAndUpdate(
      { jobId },
      { 
        status: 'processing',
        startedAt: new Date()
      }
    );
    console.log('🗑️ Clearing existing tasks and import errors before import...');
    const [deleteTasksResult, deleteErrorsResult] = await Promise.all([
      Task.deleteMany({}),
      ImportError.deleteMany({})
    ]);
    console.log(`✅ Deleted ${deleteTasksResult.deletedCount} existing tasks`);
    console.log(`✅ Deleted ${deleteErrorsResult.deletedCount} existing import errors`);
    let processedRows = 0;
    let successCount = 0;
    let failureCount = 0;
    const batchSize = 100; 
    let batch = [];
    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', async (row) => {
          try {
            processedRows++;
            const validation = validateRow(row, processedRows);
            if (!validation.isValid) {
              await ImportError.create({
                jobId,
                rowNumber: processedRows,
                rowData: row,
                errorMessage: validation.errors.join(', '),
                errorType: 'validation'
              });
              failureCount++;
            } else {
              batch.push({
                ...validation.cleanData,
                importedBy: userId,
                importJobId: jobId
              });
              if (batch.length >= batchSize) {
                try {
                  await Task.insertMany(batch);
                  successCount += batch.length;
                  batch = []; 
                } catch (dbError) {
                  console.error('Database batch insert error:', dbError);
                  for (let i = 0; i < batch.length; i++) {
                    try {
                      await Task.create(batch[i]);
                      successCount++;
                    } catch (individualError) {
                      await ImportError.create({
                        jobId,
                        rowNumber: processedRows - batch.length + i + 1,
                        rowData: batch[i],
                        errorMessage: individualError.message,
                        errorType: 'database'
                      });
                      failureCount++;
                    }
                  }
                  batch = [];
                }
              }
            }
            if (processedRows % 50 === 0) {
              await Job.findOneAndUpdate(
                { jobId },
                {
                  processedRows,
                  successCount,
                  failureCount
                }
              );
            }
          } catch (rowError) {
            console.error('Row processing error:', rowError);
            await ImportError.create({
              jobId,
              rowNumber: processedRows,
              rowData: row,
              errorMessage: rowError.message,
              errorType: 'processing'
            });
            failureCount++;
          }
        })
        .on('end', async () => {
          try {
            if (batch.length > 0) {
              try {
                await Task.insertMany(batch);
                successCount += batch.length;
              } catch (dbError) {
                console.error('Final batch insert error:', dbError);
                for (let i = 0; i < batch.length; i++) {
                  try {
                    await Task.create(batch[i]);
                    successCount++;
                  } catch (individualError) {
                    await ImportError.create({
                      jobId,
                      rowNumber: processedRows - batch.length + i + 1,
                      rowData: batch[i],
                      errorMessage: individualError.message,
                      errorType: 'database'
                    });
                    failureCount++;
                  }
                }
              }
            }
            await Job.findOneAndUpdate(
              { jobId },
              {
                status: 'completed',
                processedRows,
                successCount,
                failureCount,
                completedAt: new Date()
              }
            );
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
            console.log(`CSV processing completed for job ${jobId}. Success: ${successCount}, Failures: ${failureCount}`);
            resolve();
          } catch (finalError) {
            console.error('Final processing error:', finalError);
            await Job.findOneAndUpdate(
              { jobId },
              {
                status: 'failed',
                errorMessage: finalError.message,
                processedRows,
                successCount,
                failureCount,
                completedAt: new Date()
              }
            );
            reject(finalError);
          }
        })
        .on('error', async (error) => {
          console.error('CSV parsing error:', error);
          try {
            await Job.findOneAndUpdate(
              { jobId },
              {
                status: 'failed',
                errorMessage: error.message,
                completedAt: new Date()
              }
            );
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          } catch (updateError) {
            console.error('Error updating job status:', updateError);
          }
          reject(error);
        });
    });
  } catch (error) {
    console.error('CSV processing setup error:', error);
    try {
      await Job.findOneAndUpdate(
        { jobId },
        {
          status: 'failed',
          errorMessage: error.message,
          completedAt: new Date()
        }
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (updateError) {
      console.error('Error updating job status:', updateError);
    }
    throw error;
  }
};
module.exports = {
  processCSV
};
