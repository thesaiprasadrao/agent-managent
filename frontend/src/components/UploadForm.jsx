import React, { useState } from 'react';
import ConfirmationModal from './ConfirmationModal';
import './UploadForm.css';
const UploadForm = ({ onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Please select a CSV file');
        setSelectedFile(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };
  const handleUploadClick = () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }
    setShowConfirmation(true);
  };
  const handleConfirmedUpload = async () => {
    setShowConfirmation(false);
    await performUpload();
  };
  const performUpload = async () => {
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('csvFile', selectedFile);
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });
      if (response.status === 202) {
        const data = await response.json();
        onUploadSuccess(data);
        setSelectedFile(null);
        const fileInput = document.getElementById('csv-file-input');
        if (fileInput) {
          fileInput.value = '';
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError('Network error during upload');
    } finally {
      setUploading(false);
    }
  };
  const handleReset = () => {
    setSelectedFile(null);
    setError('');
    const fileInput = document.getElementById('csv-file-input');
    if (fileInput) {
      fileInput.value = '';
    }
  };
  return (
    <div className="upload-form">
        <div className="upload-form__header">
        <h3>Import Tasks from CSV</h3>
        <p className="upload-form__description">
          Upload a CSV file to bulk import tasks.
        </p>
        <div className="upload-form__warning">
          <strong>⚠️ Important:</strong> Importing a new CSV file will permanently delete all existing tasks and their data. This action cannot be undone.
        </div>
      </div>      <div className="upload-form__content">
        {}
        <div className="upload-form__file-section">
          <label htmlFor="csv-file-input" className="upload-form__file-label">
            Choose CSV File
          </label>
          <input
            id="csv-file-input"
            type="file"
            accept=".csv,text/csv,application/csv"
            onChange={handleFileSelect}
            disabled={uploading}
            className="upload-form__file-input"
          />
          {selectedFile && (
            <div className="upload-form__file-info">
              <span className="upload-form__file-name">
                {selectedFile.name}
              </span>
              <span className="upload-form__file-size">
                ({(selectedFile.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          )}
        </div>
        {}
        {error && (
          <div className="upload-form__error">
            {error}
          </div>
        )}
        {}
        <div className="upload-form__actions">
          <button
            onClick={handleUploadClick}
            disabled={!selectedFile || uploading}
            className="upload-form__upload-btn"
          >
            {uploading ? 'Uploading...' : 'Upload & Process'}
          </button>
          <button
            onClick={handleReset}
            disabled={uploading}
            className="upload-form__reset-btn"
          >
            Reset
          </button>
        </div>
      </div>
      {}
      <ConfirmationModal
        isOpen={showConfirmation}
        title="Confirm CSV Import"
        message="Are you sure you want to import this CSV file? This will permanently delete all existing tasks and replace them with the new data from your CSV file. This action cannot be undone."
        onConfirm={handleConfirmedUpload}
        onCancel={() => setShowConfirmation(false)}
        confirmText="Yes, Import CSV"
        cancelText="Cancel"
        type="warning"
      />
    </div>
  );
};
export default UploadForm;
