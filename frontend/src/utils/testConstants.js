/**
 * Testing constants and sample data
 * This file contains constants used for testing and development
 * DO NOT use these values in production
 */

// Sample JWT token for testing
export const SAMPLE_JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';

// Sample user data for testing
export const SAMPLE_USER = {
  id: '1234567890',
  name: 'John Doe',
  email: 'john.doe@example.com',
  admin: true
};

// Sample API endpoints for testing
export const TEST_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  AGENTS: '/api/agents',
  TASKS: '/api/tasks',
  UPLOAD: '/api/tasks/upload',
  HEALTH: '/api/health'
};

// Sample request headers with JWT
export const SAMPLE_AUTH_HEADERS = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${SAMPLE_JWT_TOKEN}`
};

// Sample CSV data for testing
export const SAMPLE_CSV_DATA = `
id,title,description,priority,assigned_to
1,Sample Task 1,This is a sample task description,high,
2,Sample Task 2,Another sample task,medium,
3,Sample Task 3,Third sample task,low,
`.trim();

// Sample agent data
export const SAMPLE_AGENTS = [
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    mobileNumber: '+1234567890',
    isActive: true
  },
  {
    name: 'Bob Smith',
    email: 'bob@example.com',
    mobileNumber: '+1234567891',
    isActive: true
  },
  {
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    mobileNumber: '+1234567892',
    isActive: false
  }
];

// Test configuration
export const TEST_CONFIG = {
  API_BASE_URL: 'http://localhost:5000/api',
  FRONTEND_URL: 'http://localhost:3000',
  TIMEOUT: 5000,
  RETRY_ATTEMPTS: 3
};

// Environment-specific settings
export const ENV_CONFIG = {
  development: {
    API_URL: 'http://localhost:5000/api',
    DEBUG: true,
    LOG_LEVEL: 'debug'
  },
  test: {
    API_URL: 'http://localhost:5001/api',
    DEBUG: false,
    LOG_LEVEL: 'error'
  },
  production: {
    API_URL: process.env.REACT_APP_API_URL || '/api',
    DEBUG: false,
    LOG_LEVEL: 'warn'
  }
};

// Helper function to get current environment config
export const getCurrentEnvConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  return ENV_CONFIG[env] || ENV_CONFIG.development;
};

// Warning for production use
if (process.env.NODE_ENV === 'production') {
  console.warn('⚠️ WARNING: Testing constants are included in production build. Remove before deployment!');
}
