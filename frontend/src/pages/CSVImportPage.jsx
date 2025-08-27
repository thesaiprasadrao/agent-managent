import React, { useState } from 'react';
import UploadForm from '../components/UploadForm';
import ImportStatus from '../components/ImportStatus';
import './CSVImportPage.css';
const CSVImportPage = () => {
  const [currentJob, setCurrentJob] = useState(null);
  const [importHistory, setImportHistory] = useState([]);
  const handleUploadSuccess = (uploadResponse) => {
    const newJob = {
      jobId: uploadResponse.jobId,
      totalRows: uploadResponse.totalRows,
      startTime: new Date(),
      status: 'processing'
    };
    setCurrentJob(newJob);
  };
  const handleJobComplete = (completedJob) => {
    setImportHistory(prev => [completedJob, ...prev]);
  };
  const handleCloseStatus = () => {
    setCurrentJob(null);
  };
  const handleViewHistory = (job) => {
    setCurrentJob({ jobId: job.jobId });
  };
  return (
    <div className="csv-import-page">
      <div className="csv-import-page__header">
        <h1>CSV Task Import</h1>
        <p className="csv-import-page__description">
          Upload CSV files to bulk import tasks into the system. 
          Monitor progress in real-time and view detailed error reports.
        </p>
      </div>
      <div className="csv-import-page__content">
        {}
        {!currentJob && (
          <div className="csv-import-page__upload-section">
            <UploadForm onUploadSuccess={handleUploadSuccess} />
          </div>
        )}
        {}
        {currentJob && (
          <div className="csv-import-page__status-section">
            <ImportStatus
              jobId={currentJob.jobId}
              onJobComplete={handleJobComplete}
              onClose={handleCloseStatus}
            />
          </div>
        )}
        {}
        {!currentJob && importHistory.length > 0 && (
          <div className="csv-import-page__history-section">
            <h2>Recent Imports</h2>
            <div className="csv-import-page__history-list">
              {importHistory.map((job, index) => (
                <div key={job.jobId} className="csv-import-page__history-item">
                  <div className="history-item__info">
                    <div className="history-item__filename">
                      {job.filename}
                    </div>
                    <div className="history-item__stats">
                      <span className={`status-badge status-${job.status}`}>
                        {job.status}
                      </span>
                      <span className="stats-text">
                        {job.successCount}/{job.totalRows} imported
                      </span>
                      {job.failureCount > 0 && (
                        <span className="failure-text">
                          {job.failureCount} failed
                        </span>
                      )}
                    </div>
                    <div className="history-item__date">
                      {new Date(job.completedAt || job.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => handleViewHistory(job)}
                    className="history-item__view-btn"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default CSVImportPage;
