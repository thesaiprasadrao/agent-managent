import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { getAgentDashboard, distributeTasks, getTaskStats, getAllTasksForExport } from '../utils/api';
import { exportTasksToPDF } from '../utils/pdfExport';
import './AgentDashboard.css';
const AgentDashboard = forwardRef(({ onViewAgentTasks }, ref) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [taskStats, setTaskStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [distributing, setDistributing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashboardResponse, statsResponse] = await Promise.all([
        getAgentDashboard(),
        getTaskStats()
      ]);
      setDashboardData(dashboardResponse.data);
      setTaskStats(statsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  const refreshDashboard = async () => {
    try {
      const [dashboardResponse, statsResponse] = await Promise.all([
        getAgentDashboard(),
        getTaskStats()
      ]);
      setDashboardData(dashboardResponse.data);
      setTaskStats(statsResponse.data);
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
    }
  };
  const handleDistributeTasks = async () => {
    try {
      setDistributing(true);
      setError(null);
      setSuccessMessage(null);
      const response = await distributeTasks();
      setSuccessMessage(response.message);
      await fetchDashboardData();
    } catch (error) {
      console.error('Error distributing tasks:', error);
      setError(error.message);
    } finally {
      setDistributing(false);
    }
  };
  const handleExportToPDF = async () => {
    try {
      setExporting(true);
      setError(null);
      setSuccessMessage(null);
      const response = await getAllTasksForExport();
      const tasksData = response.data.tasks;
      if (!tasksData || tasksData.length === 0) {
        setError('No tasks found to export');
        return;
      }
      const filename = exportTasksToPDF(tasksData);
      setSuccessMessage(`PDF exported successfully: ${filename}`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setError(error.message);
    } finally {
      setExporting(false);
    }
  };
  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error]);
  useEffect(() => {
    fetchDashboardData();
  }, []);
  useImperativeHandle(ref, () => ({
    refreshDashboard
  }));
  if (loading) {
    return (
      <div className="agent-dashboard">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="agent-dashboard">
      {}
      {taskStats && (
        <div className="task-stats-section">
          <h3>Task Overview</h3>
          <div className="stats-grid">
            <div className="stat-card unassigned">
              <div className="stat-number">{taskStats.unassigned}</div>
              <div className="stat-label">Unassigned</div>
            </div>
            <div className="stat-card assigned">
              <div className="stat-number">{taskStats.assigned}</div>
              <div className="stat-label">Pending</div>
            </div>
            <div className="stat-card in-progress">
              <div className="stat-number">{taskStats.in_progress}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card completed">
              <div className="stat-number">{taskStats.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat-card total">
              <div className="stat-number">{taskStats.total}</div>
              <div className="stat-label">Total Tasks</div>
            </div>
          </div>
        </div>
      )}
      {}
      <div className="distribution-section">
        <div className="distribution-header">
          <h3>Task Distribution</h3>
          <div className="distribution-buttons">
            {taskStats && taskStats.unassigned > 0 && (
              <button
                onClick={handleDistributeTasks}
                disabled={distributing}
                className={`distribute-button ${distributing ? 'distributing' : ''}`}
              >
                {distributing ? (
                  <>
                    <div className="button-spinner"></div>
                    Distributing Tasks...
                  </>
                ) : (
                  `Distribute ${taskStats.unassigned} Unassigned Tasks`
                )}
              </button>
            )}
            {taskStats && taskStats.total > 0 && (
              <button
                onClick={handleExportToPDF}
                disabled={exporting}
                className={`export-button ${exporting ? 'exporting' : ''}`}
              >
                {exporting ? (
                  <>
                    <div className="button-spinner"></div>
                    Exporting PDF...
                  </>
                ) : (
                  <>
                    <svg className="export-icon" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Export to PDF
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        {}
        {successMessage && (
          <div className="message success-message">
            <div className="message-text">{successMessage}</div>
          </div>
        )}
        {error && (
          <div className="message error-message">
            <div className="message-text">{error}</div>
          </div>
        )}
        {taskStats && taskStats.unassigned === 0 && taskStats.total > 0 && (taskStats.totalAssigned > 0 || taskStats.completed > 0) && (
          <div className="message info-message">
            <div className="message-text">
              {taskStats.completed === taskStats.total 
                ? "All tasks have been completed! Great work!" 
                : "All available tasks have been assigned or are in progress."
              }
            </div>
          </div>
        )}
        {taskStats && taskStats.total === 0 && (
          <div className="message info-message">
            <div className="message-text">No tasks found. Import some tasks first using the CSV import feature.</div>
          </div>
        )}
      </div>
      {}
      {dashboardData && (
        <div className="agents-section">
          <div className="agents-header-compact">
            <h3>Agent Workload</h3>
            {dashboardData.summary && (
              <div className="summary-stats-vertical">
                <div className="stat-item">
                  <span className="stat-label">Total Agents:</span>
                  <span className="stat-value">{dashboardData.summary.totalAgents}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Assigned Tasks:</span>
                  <span className="stat-value">{dashboardData.summary.totalAssignedTasks}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Avg Tasks/Agent:</span>
                  <span className="stat-value">{dashboardData.summary.averageTasksPerAgent}</span>
                </div>
              </div>
            )}
          </div>
          {dashboardData.agents && dashboardData.agents.length > 0 ? (
            <div className="agents-grid">
              {dashboardData.agents.map((agent) => (
                <div key={agent._id} className="agent-card">
                  <div className="agent-header">
                    <div className="agent-avatar">
                      {agent.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="agent-info">
                      <h4 className="agent-name">{agent.name}</h4>
                      <p className="agent-email">{agent.email}</p>
                    </div>
                  </div>
                  <div className="agent-stats">
                    <div className="task-count">
                      <span className="count-number">{agent.taskCount}</span>
                      <span className="count-label">Assigned Tasks</span>
                    </div>
                  </div>
                  {agent.taskCount > 0 && (
                    <button
                      onClick={() => onViewAgentTasks(agent)}
                      className="view-tasks-button"
                    >
                      View Tasks
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="no-agents">
              <p>No active agents found.</p>
            </div>
          )}
        </div>
      )}
      {}
      <div className="dashboard-actions">
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="refresh-button"
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>
    </div>
  );
});
export default AgentDashboard;
