const fs = require('fs');
const path = require('path');
const multer = require('multer');
const csv = require('csv-parser');
const { v4: uuidv4 } = require('uuid');
const Job = require('../models/Job');
const ImportError = require('../models/ImportError');
const csvProcessor = require('../workers/csvProcessor');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || 
      file.mimetype === 'application/csv' ||
      file.originalname.toLowerCase().endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'), false);
  }
};
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 
  }
});
const validateCSVHeaders = (filePath) => {
  return new Promise((resolve, reject) => {
    const requiredHeaders = ['FirstName', 'Phone', 'Notes'];
    let headers = [];
    let isFirstRow = true;
    fs.createReadStream(filePath)
      .pipe(csv({ headers: false }))
      .on('data', (row) => {
        if (isFirstRow) {
          headers = Object.values(row);
          isFirstRow = false;
          return;
        }
      })
      .on('end', () => {
        const missingHeaders = requiredHeaders.filter(
          header => !headers.includes(header)
        );
        if (missingHeaders.length > 0) {
          resolve({
            success: false,
            message: `Missing required headers: ${missingHeaders.join(', ')}. Expected headers: ${requiredHeaders.join(', ')}`
          });
        } else {
          resolve({
            success: true,
            message: 'Headers validation passed'
          });
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};
const countCSVRows = (filePath) => {
  return new Promise((resolve, reject) => {
    let rowCount = 0;
    let isFirstRow = true;
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', () => {
        if (!isFirstRow) {
          rowCount++;
        } else {
          isFirstRow = false;
        }
      })
      .on('end', () => {
        resolve(rowCount);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};
const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a CSV file.'
      });
    }
    const filePath = req.file.path;
    const filename = req.file.originalname;
    try {
      const headerValidation = await validateCSVHeaders(filePath);
      if (!headerValidation.success) {
        fs.unlinkSync(filePath);
        return res.status(400).json({
          success: false,
          message: headerValidation.message
        });
      }
      const totalRows = await countCSVRows(filePath);
      if (totalRows === 0) {
        fs.unlinkSync(filePath);
        return res.status(400).json({
          success: false,
          message: 'CSV file is empty or contains only headers.'
        });
      }
      const jobId = uuidv4();
      const job = new Job({
        jobId,
        userId: req.user.userId,
        filename,
        status: 'pending',
        totalRows
      });
      await job.save();
      csvProcessor.processCSV({
        jobId,
        filePath,
        userId: req.user.userId,
        totalRows
      });
      res.status(202).json({
        success: true,
        message: 'File uploaded and scheduled for processing.',
        jobId,
        totalRows
      });
    } catch (validationError) {
      console.error('CSV validation error:', validationError);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      res.status(400).json({
        success: false,
        message: 'Error validating CSV file format.'
      });
    }
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error during file upload.'
    });
  }
};
const getJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findOne({ jobId }).populate('userId', 'name email');
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }
    if (job.userId._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own jobs.'
      });
    }
    const progressPercentage = job.totalRows > 0 
      ? Math.round((job.processedRows / job.totalRows) * 100)
      : 0;
    const response = {
      success: true,
      job: {
        jobId: job.jobId,
        filename: job.filename,
        status: job.status,
        totalRows: job.totalRows,
        processedRows: job.processedRows,
        successCount: job.successCount,
        failureCount: job.failureCount,
        progressPercentage,
        createdAt: job.createdAt,
        startedAt: job.startedAt,
        completedAt: job.completedAt
      }
    };
    if (job.status === 'failed' && job.errorMessage) {
      response.job.errorMessage = job.errorMessage;
    }
    res.json(response);
  } catch (error) {
    console.error('Get job status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching job status.'
    });
  }
};
const getJobErrors = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const job = await Job.findOne({ jobId });
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }
    if (job.userId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view errors for your own jobs.'
      });
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const errors = await ImportError.find({ jobId })
      .sort({ rowNumber: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    const totalErrors = await ImportError.countDocuments({ jobId });
    res.json({
      success: true,
      errors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalErrors / parseInt(limit)),
        totalErrors,
        hasNextPage: skip + errors.length < totalErrors,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get job errors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching job errors.'
    });
  }
};
module.exports = {
  upload: upload.single('csvFile'),
  uploadCSV,
  getJobStatus,
  getJobErrors
};
