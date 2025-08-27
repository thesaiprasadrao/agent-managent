import React, { useState, useEffect } from 'react';
import { getAgentTasks, updateTaskStatus } from '../utils/api';
import './AgentTaskView.css';
const AgentTaskView = ({ agent, onClose, onTaskUpdate }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const fetchAgentTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        sortBy,
        order: sortOrder,
        limit: 1000 
      };
      const response = await getAgentTasks(agent._id, params);
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Error fetching agent tasks:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  const handleSortChange = (field) => {
    if (field === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };
  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      setError(null);
      await updateTaskStatus(taskId, newStatus);
      await fetchAgentTasks();
      if (onTaskUpdate) {
        onTaskUpdate();
      }
      console.log(`✅ Task status updated to '${newStatus}'`);
    } catch (error) {
      console.error('Error updating task status:', error);
      setError(error.message);
    }
  };
  const getStatusActions = (currentStatus) => {
    switch (currentStatus) {
      case 'assigned':
        return [
          { status: 'in_progress', label: 'Start', className: 'btn-start' }
        ];
      case 'in_progress':
        return [
          { status: 'completed', label: 'Complete', className: 'btn-complete' }
        ];
      case 'completed':
      case 'cancelled':
      default:
        return [];
    }
  };
  useEffect(() => {
    if (agent && agent._id) {
      fetchAgentTasks();
    }
  }, [agent, sortBy, sortOrder]);
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const truncateText = (text, maxLength = 50) => {
    if (!text) return '-';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'assigned':
        return 'status-assigned';
      case 'in_progress':
        return 'status-in-progress';
      case 'completed':
        return 'status-completed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-unassigned';
    }
  };
  return (
    <div className="agent-task-view-overlay" onClick={onClose}>
      <div className="agent-task-view" onClick={(e) => e.stopPropagation()}>
        <div className="task-view-header">
          <div className="agent-info">
            <div className="agent-avatar">
              {agent.name.charAt(0).toUpperCase()}
            </div>
            <div className="agent-details">
              <h2>{agent.name}</h2>
              <p>{agent.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="close-button">
            ✕
          </button>
        </div>
        <div className="task-view-content">
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading tasks...</p>
            </div>
          ) : error ? (
            <div className="error-message">
              <div className="error-text">{error}</div>
              <button onClick={() => fetchAgentTasks()} className="retry-button">
                Retry
              </button>
            </div>
          ) : (
            <>
              {}
              <div className="task-summary">
                <h3>Task Summary</h3>
                <div className="summary-stats">
                  <div className="summary-item">
                    <span className="stat-number">{tasks.length}</span>
                    <span className="stat-label">Total Tasks</span>
                  </div>
                  <div className="summary-item">
                    <span className="stat-number">{tasks.filter(t => t.status === 'assigned').length}</span>
                    <span className="stat-label">Assigned</span>
                  </div>
                  <div className="summary-item">
                    <span className="stat-number">{tasks.filter(t => t.status === 'in_progress').length}</span>
                    <span className="stat-label">In Progress</span>
                  </div>
                  <div className="summary-item">
                    <span className="stat-number">{tasks.filter(t => t.status === 'completed').length}</span>
                    <span className="stat-label">Completed</span>
                  </div>
                </div>
              </div>
              {}
              {tasks && tasks.length > 0 ? (
                <div className="tasks-table-container">
                  <table className="tasks-table">
                    <thead>
                      <tr>
                        <th 
                          onClick={() => handleSortChange('firstName')}
                          className={`sortable ${sortBy === 'firstName' ? 'active' : ''}`}
                        >
                          Name
                          {sortBy === 'firstName' && (
                            <span className="sort-indicator">
                              {sortOrder === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </th>
                        <th 
                          onClick={() => handleSortChange('phone')}
                          className={`sortable ${sortBy === 'phone' ? 'active' : ''}`}
                        >
                          Phone
                          {sortBy === 'phone' && (
                            <span className="sort-indicator">
                              {sortOrder === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </th>
                        <th>Notes</th>
                        <th 
                          onClick={() => handleSortChange('status')}
                          className={`sortable ${sortBy === 'status' ? 'active' : ''}`}
                        >
                          Status
                          {sortBy === 'status' && (
                            <span className="sort-indicator">
                              {sortOrder === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </th>
                        <th 
                          onClick={() => handleSortChange('createdAt')}
                          className={`sortable ${sortBy === 'createdAt' ? 'active' : ''}`}
                        >
                          Created
                          {sortBy === 'createdAt' && (
                            <span className="sort-indicator">
                              {sortOrder === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </th>
                        <th className="actions-column">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task) => (
                        <tr key={task._id}>
                          <td>
                            <div className="task-name">
                              {task.firstName || '-'}
                            </div>
                          </td>
                          <td>
                            <div className="task-phone">
                              {task.phone || '-'}
                            </div>
                          </td>
                          <td>
                            <div className="task-notes" title={task.notes}>
                              {truncateText(task.notes)}
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${getStatusBadgeClass(task.status)}`}>
                              {task.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <div className="task-date">
                              {formatDate(task.createdAt)}
                            </div>
                          </td>
                          <td className="actions-cell">
                            <div className="task-actions">
                              {getStatusActions(task.status).map((action, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleStatusUpdate(task._id, action.status)}
                                  className={`action-btn ${action.className}`}
                                  title={action.label}
                                >
                                  <span className="action-text">{action.label}</span>
                                </button>
                              ))}
                              {getStatusActions(task.status).length === 0 && (
                                <span className="no-actions">No actions available</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="no-tasks">
                  <div className="no-tasks-icon">📋</div>
                  <h3>No Tasks Found</h3>
                  <p>This agent has no assigned tasks.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
export default AgentTaskView;
