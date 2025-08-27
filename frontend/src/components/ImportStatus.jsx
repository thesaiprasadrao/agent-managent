import React, { useState, useEffect } from 'react';
import './ImportStatus.css';
const ImportStatus = ({ jobId, onJobComplete, onClose }) => {
  const [jobStatus, setJobStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [polling, setPolling] = useState(true);
  const [showErrors, setShowErrors] = useState(false);
  const [errors, setErrors] = useState([]);
  const [errorsPagination, setErrorsPagination] = useState(null);
  const fetchJobStatus = async () => {
    try {
      const response = await fetch(`/api/uploads/status/${jobId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setJobStatus(data.job);
        setError('');
        if (data.job.status === 'completed' || data.job.status === 'failed') {
          setPolling(false);
          if (onJobComplete) {
            onJobComplete(data.job);
          }
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch job status');
        setPolling(false);
      }
    } catch (err) {
      console.error('Error fetching job status:', err);
      setError('Network error while fetching status');
      setPolling(false);
    } finally {
      setLoading(false);
    }
  };
  const fetchJobErrors = async (page = 1) => {
    try {
      const response = await fetch(`/api/uploads/errors/${jobId}?page=${page}&limit=10`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setErrors(data.errors);
        setErrorsPagination(data.pagination);
      } else {
        console.error('Failed to fetch job errors');
      }
    } catch (err) {
      console.error('Error fetching job errors:', err);
    }
  };
  useEffect(() => {
    fetchJobStatus();
    let intervalId;
    if (polling) {
      intervalId = setInterval(fetchJobStatus, 2000); 
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [jobId, polling]);
  useEffect(() => {
    if (showErrors && jobStatus && jobStatus.failureCount > 0) {
      fetchJobErrors();
    }
  }, [showErrors, jobStatus]);
  const getStatusInfo = () => {
    if (!jobStatus) return { text: 'Loading...', className: 'loading' };
    switch (jobStatus.status) {
      case 'pending':
        return { text: 'Pending', className: 'pending' };
      case 'processing':
        return { text: 'Processing', className: 'processing' };
      case 'completed':
        return { text: 'Completed', className: 'completed' };
      case 'failed':
        return { text: 'Failed', className: 'failed' };
      default:
        return { text: 'Unknown', className: 'unknown' };
    }
  };
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };
  if (loading && !jobStatus) {
    return (
      <div className="import-status">
        <div className="import-status__loading">
          <div className="import-status__spinner"></div>
          <p>Loading job status...</p>
        </div>
      </div>
    );
  }
  if (error && !jobStatus) {
    return (
      <div className="import-status">
        <div className="import-status__error">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={onClose} className="import-status__close-btn">
            Close
          </button>
        </div>
      </div>
    );
  }
  const statusInfo = getStatusInfo();
  return (
    <div className="import-status">
      <div className="import-status__header">
        <h3>Import Status</h3>
        <button onClick={onClose} className="import-status__close-btn">
          ×
        </button>
      </div>
      <div className="import-status__content">
        {}
        <div className="import-status__job-info">
          <div className="import-status__info-row">
            <span className="label">Job ID:</span>
            <span className="value">{jobStatus.jobId}</span>
          </div>
          <div className="import-status__info-row">
            <span className="label">File:</span>
            <span className="value">{jobStatus.filename}</span>
          </div>
          <div className="import-status__info-row">
            <span className="label">Status:</span>
            <span className={`value status-${statusInfo.className}`}>
              {statusInfo.text}
            </span>
          </div>
          <div className="import-status__info-row">
            <span className="label">Created:</span>
            <span className="value">{formatDate(jobStatus.createdAt)}</span>
          </div>
        </div>
        {}
        {jobStatus.status === 'completed' && (
          <div className="import-status__summary">
            <h4>Import Summary</h4>
            <div className="import-status__summary-content">
              <p>
                <strong>Import completed successfully!</strong>
              </p>
              <p>
                {jobStatus.successCount} rows imported successfully.
                {jobStatus.failureCount > 0 && (
                  <span> {jobStatus.failureCount} rows failed to import.</span>
                )}
              </p>
              {jobStatus.completedAt && (
                <p>Completed at: {formatDate(jobStatus.completedAt)}</p>
              )}
            </div>
          </div>
        )}
        {}
        {jobStatus.status === 'failed' && (
          <div className="import-status__summary error">
            <h4>Import Failed</h4>
            <div className="import-status__summary-content">
              <p>
                <strong>Import failed to complete.</strong>
              </p>
              {jobStatus.errorMessage && (
                <p>Error: {jobStatus.errorMessage}</p>
              )}
              {jobStatus.completedAt && (
                <p>Failed at: {formatDate(jobStatus.completedAt)}</p>
              )}
            </div>
          </div>
        )}
        {}
        {jobStatus.failureCount > 0 && (
          <div className="import-status__errors">
            <div className="import-status__errors-header">
              <h4>Import Errors ({jobStatus.failureCount})</h4>
              <button
                onClick={() => setShowErrors(!showErrors)}
                className="import-status__toggle-errors"
              >
                {showErrors ? 'Hide Details' : 'Show Details'}
              </button>
            </div>
            {showErrors && (
              <div className="import-status__errors-list">
                {errors.map((error, index) => (
                  <div key={index} className="import-status__error-item">
                    <div className="error-header">
                      <span className="error-row">Row {error.rowNumber}</span>
                      <span className="error-type">{error.errorType}</span>
                    </div>
                    <div className="error-message">{error.errorMessage}</div>
                    <div className="error-data">
                      <strong>Data:</strong> {JSON.stringify(error.rowData)}
                    </div>
                  </div>
                ))}
                {errorsPagination && errorsPagination.totalPages > 1 && (
                  <div className="import-status__pagination">
                    <button
                      onClick={() => fetchJobErrors(errorsPagination.currentPage - 1)}
                      disabled={!errorsPagination.hasPrevPage}
                    >
                      Previous
                    </button>
                    <span>
                      Page {errorsPagination.currentPage} of {errorsPagination.totalPages}
                    </span>
                    <button
                      onClick={() => fetchJobErrors(errorsPagination.currentPage + 1)}
                      disabled={!errorsPagination.hasNextPage}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default ImportStatus;
