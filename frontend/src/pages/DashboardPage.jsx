import React, { useState, useRef } from 'react';
import AgentDashboard from '../components/AgentDashboard';
import AgentTaskView from '../components/AgentTaskView';
import './DashboardPage.css';
const DashboardPage = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const dashboardRef = useRef(null);
  const handleViewAgentTasks = (agent) => {
    setSelectedAgent(agent);
  };
  const handleCloseAgentTasks = () => {
    setSelectedAgent(null);
  };
  const handleTaskUpdate = () => {
    if (dashboardRef.current && dashboardRef.current.refreshDashboard) {
      dashboardRef.current.refreshDashboard();
    }
  };
  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <h1>Task Distribution Dashboard</h1>
        <p>Manage and distribute tasks across your agent workforce</p>
      </div>
      <div className="dashboard-page-content">
        <AgentDashboard 
          ref={dashboardRef}
          onViewAgentTasks={handleViewAgentTasks} 
        />
      </div>
      {}
      {selectedAgent && (
        <AgentTaskView
          agent={selectedAgent}
          onClose={handleCloseAgentTasks}
          onTaskUpdate={handleTaskUpdate}
        />
      )}
    </div>
  );
};
export default DashboardPage;
