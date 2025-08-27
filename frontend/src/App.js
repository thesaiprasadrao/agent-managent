import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginForm from './components/LoginForm';
import Dashboard from './pages/Dashboard';
import DashboardPage from './pages/DashboardPage';
import AgentManagementPage from './pages/AgentManagementPage';
import CSVImportPage from './pages/CSVImportPage';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {}
            <Route path="/login" element={<LoginForm />} />
            {}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/task-distribution" 
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/agents" 
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <AgentManagementPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/import" 
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <CSVImportPage />
                </ProtectedRoute>
              } 
            />
            {}
            <Route 
              path="/" 
              element={<Navigate to="/dashboard" replace />} 
            />
            {}
            <Route path="*" element={<NotFound />} />
          </Routes>
          {}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}
const NotFound = () => {
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="not-found-icon">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
        <h1 className="not-found-title">404 - Page Not Found</h1>
        <p className="not-found-message">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="not-found-actions">
          <button 
            onClick={() => window.history.back()}
            className="not-found-button secondary"
          >
            Go Back
          </button>
          <button 
            onClick={() => window.location.href = '/dashboard'}
            className="not-found-button primary"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
export default App;
