import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import './EditAgentModal.css';
const EditAgentModal = ({ isOpen, agent, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (agent) {
      setFormData({
        name: agent.name || '',
        mobileNumber: agent.mobileNumber || ''
      });
      setErrors({});
    }
  }, [agent]);
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      onCancel();
    }
  };
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape' && !isSubmitting) {
      onCancel();
    }
  }, [isSubmitting, onCancel]);
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleKeyDown]);
  if (!isOpen || !agent) return null;
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name cannot exceed 100 characters';
    }
    const mobileRegex = /^\+[1-9]\d{1,14}$/;
    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!mobileRegex.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Mobile number must be in E.164 format (e.g., +919876543210)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    if (formData.name === agent.name && formData.mobileNumber === agent.mobileNumber) {
      toast.info('No changes detected');
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/agents/${agent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        onSuccess(data.data);
      } else {
        if (data.errors && Array.isArray(data.errors)) {
          const serverErrors = {};
          data.errors.forEach(error => {
            if (error.path || error.param) {
              serverErrors[error.path || error.param] = error.msg || error.message;
            }
          });
          setErrors(serverErrors);
        } else {
          toast.error(data.message || 'Failed to update agent');
        }
      }
    } catch (error) {
      console.error('Error updating agent:', error);
      toast.error('Failed to update agent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="edit-agent-modal">
        <div className="modal-header">
          <h3 className="modal-title">Edit Agent</h3>
          <button
            className="modal-close"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            ×
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} className="edit-form">
            {}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                value={agent.email}
                className="form-input readonly"
                readOnly
              />
              <small className="help-text">
                Email cannot be changed
              </small>
            </div>
            {}
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="Enter agent's full name"
                maxLength={100}
                disabled={isSubmitting}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>
            {}
            <div className="form-group">
              <label htmlFor="mobileNumber" className="form-label">
                Mobile Number <span className="required">*</span>
              </label>
              <input
                type="tel"
                id="mobileNumber"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                className={`form-input ${errors.mobileNumber ? 'error' : ''}`}
                placeholder="+919876543210"
                disabled={isSubmitting}
              />
              {errors.mobileNumber && <span className="error-message">{errors.mobileNumber}</span>}
              <small className="help-text">
                Use E.164 format (e.g., +919876543210)
              </small>
            </div>
            {}
            <div className="form-actions">
              <button
                type="button"
                onClick={onCancel}
                className="btn btn-secondary"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`btn btn-primary ${isSubmitting ? 'loading' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Agent'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
export default EditAgentModal;
