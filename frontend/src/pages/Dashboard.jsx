import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
const Dashboard = () => {
  const { user, logout } = useAuth();
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  return (
    <div className="dashboard-container">
      {}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="dashboard-title">Admin Dashboard</h1>
            <p className="dashboard-subtitle">Admin-Agent Management System</p>
          </div>
          <div className="header-right">
            <div className="user-info">
              <div className="user-avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="user-details">
                <span className="user-name">{user?.name || 'Admin User'}</span>
                <span className="user-role">{user?.role || 'admin'}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="logout-button"
              title="Logout"
            >
              <svg className="logout-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
      {}
      <main className="dashboard-main">
        <div className="dashboard-content">
          {}
          <section className="welcome-section">
            <div className="welcome-card">
              <div className="welcome-header">
                <h2 className="welcome-title">
                  Welcome back, {user?.name || 'Admin'}! 👋
                </h2>
                <p className="welcome-message">
                  Manage your agents and tasks efficiently with our comprehensive management system.
                </p>
              </div>
            </div>
          </section>
          {}
          <section className="features-section">
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="feature-content">
                  <h3 className="feature-title">Agent Management</h3>
                  <p className="feature-description">Create, edit, and manage agent profiles with comprehensive details and status tracking.</p>
                  <Link to="/agents" className="feature-action">
                    Manage Agents →
                  </Link>
                </div>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="feature-content">
                  <h3 className="feature-title">CSV Task Import</h3>
                  <p className="feature-description">Upload and import tasks in bulk via CSV files with real-time progress tracking and error handling.</p>
                  <Link to="/import" className="feature-action">
                    Import Tasks →
                  </Link>
                </div>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="feature-content">
                  <h3 className="feature-title">Task Distribution</h3>
                  <p className="feature-description">Automatically distribute unassigned tasks fairly among available agents with intelligent algorithms.</p>
                  <Link to="/task-distribution" className="feature-action">
                    Distribute Tasks →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
export default Dashboard;
