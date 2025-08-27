import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const AuthLoadingSpinner = () => (
  <div className="auth-loading-container">
    <div className="auth-loading-content">
      <div className="auth-spinner"></div>
      <p className="auth-loading-text">Verifying authentication...</p>
    </div>
    <style>{`
      .auth-loading-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #f8fafc;
        font-family: 'Inter', sans-serif;
      }
      .auth-loading-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        padding: 2rem;
      }
      .auth-spinner {
        width: 2rem;
        height: 2rem;
        border: 3px solid #e2e8f0;
        border-radius: 50%;
        border-top-color: #667eea;
        animation: spin 1s linear infinite;
      }
      .auth-loading-text {
        font-size: 0.875rem;
        color: #64748b;
        margin: 0;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .auth-spinner {
          animation: none;
        }
      }
    `}</style>
  </div>
);
const ProtectedRoute = ({ 
  children, 
  requiredRoles = ['admin'], 
  redirectTo = '/login' 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  if (isLoading) {
    return <AuthLoadingSpinner />;
  }
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={redirectTo} 
        state={{ from: location }} 
        replace 
      />
    );
  }
  if (requiredRoles && requiredRoles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !requiredRoles.includes(userRole)) {
      console.warn(`Access denied. User role: ${userRole}, Required roles: ${requiredRoles.join(', ')}`);
      return (
        <div className="access-denied-container">
          <div className="access-denied-content">
            <div className="access-denied-icon">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="access-denied-title">Access Denied</h1>
            <p className="access-denied-message">
              You don't have permission to access this page.
            </p>
            <p className="access-denied-details">
              Required role: {requiredRoles.join(' or ')}<br />
              Your role: {userRole || 'Unknown'}
            </p>
          </div>
          <style>{`
            .access-denied-container {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              background-color: #f8fafc;
              font-family: 'Inter', sans-serif;
              padding: 1rem;
            }
            .access-denied-content {
              text-align: center;
              max-width: 400px;
              padding: 2rem;
              background: white;
              border-radius: 12px;
              box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
              border: 1px solid #e2e8f0;
            }
            .access-denied-icon {
              width: 4rem;
              height: 4rem;
              margin: 0 auto 1.5rem;
              color: #ef4444;
            }
            .access-denied-icon svg {
              width: 100%;
              height: 100%;
            }
            .access-denied-title {
              font-size: 1.5rem;
              font-weight: 700;
              color: #1e293b;
              margin: 0 0 1rem 0;
            }
            .access-denied-message {
              font-size: 1rem;
              color: #475569;
              margin: 0 0 1rem 0;
              line-height: 1.5;
            }
            .access-denied-details {
              font-size: 0.875rem;
              color: #64748b;
              margin: 0;
              line-height: 1.4;
              padding: 1rem;
              background-color: #f8fafc;
              border-radius: 6px;
              border: 1px solid #e2e8f0;
            }
          `}</style>
        </div>
      );
    }
  }
  return children;
};
export const withAuth = (Component, options = {}) => {
  const AuthenticatedComponent = (props) => (
    <ProtectedRoute {...options}>
      <Component {...props} />
    </ProtectedRoute>
  );
  AuthenticatedComponent.displayName = `withAuth(${Component.displayName || Component.name})`;
  return AuthenticatedComponent;
};
export const useHasRole = (roles) => {
  const { user } = useAuth();
  if (!user || !user.role) {
    return false;
  }
  const requiredRoles = Array.isArray(roles) ? roles : [roles];
  return requiredRoles.includes(user.role);
};
export const useIsAdmin = () => {
  return useHasRole('admin');
};
export default ProtectedRoute;
