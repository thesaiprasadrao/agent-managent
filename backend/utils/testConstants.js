/**
 * Backend testing constants and sample data
 * This file contains constants used for testing and development
 * DO NOT use these values in production
 */

// Sample JWT token for testing
const SAMPLE_JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';

// Sample user data for testing
const SAMPLE_USER = {
  id: '1234567890',
  name: 'John Doe',
  email: 'john.doe@example.com',
  admin: true
};

// Sample agent data for seeding/testing
const SAMPLE_AGENTS = [
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    mobileNumber: '+1234567890',
    password: 'Password123!',
    isActive: true
  },
  {
    name: 'Bob Smith',
    email: 'bob@example.com',
    mobileNumber: '+1234567891',
    password: 'Password123!',
    isActive: true
  },
  {
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    mobileNumber: '+1234567892',
    password: 'Password123!',
    isActive: false
  }
];

// Sample task data
const SAMPLE_TASKS = [
  {
    title: 'Sample Task 1',
    description: 'This is a sample task description',
    priority: 'high',
    status: 'unassigned',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  },
  {
    title: 'Sample Task 2',
    description: 'Another sample task',
    priority: 'medium',
    status: 'unassigned',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
  },
  {
    title: 'Sample Task 3',
    description: 'Third sample task',
    priority: 'low',
    status: 'unassigned',
    dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000) // 21 days from now
  }
];

// Test admin user
const TEST_ADMIN = {
  email: 'admin@taskmanagement.com',
  password: 'Admin123!',
  role: 'admin'
};

// Test configuration
const TEST_CONFIG = {
  DATABASE_URL: 'mongodb://localhost:27017/taskmanagement_test',
  JWT_SECRET: 'test_jwt_secret_key_do_not_use_in_production',
  JWT_EXPIRES_IN: '1h',
  BCRYPT_ROUNDS: 10,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_FILE_TYPES: ['text/csv', 'application/csv']
};

// Sample CSV content for testing
const SAMPLE_CSV_CONTENT = `id,title,description,priority,assigned_to,due_date
1,Sample Task 1,This is a sample task description,high,,2024-09-15
2,Sample Task 2,Another sample task,medium,,2024-09-20
3,Sample Task 3,Third sample task,low,,2024-09-25
4,Sample Task 4,Fourth sample task,high,,2024-09-30
5,Sample Task 5,Fifth sample task,medium,,2024-10-05`;

// Invalid CSV content for error testing
const INVALID_CSV_CONTENT = `invalid,header,structure
1,Task without required fields
2,Another incomplete task`;

// HTTP status codes for testing
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Error messages for testing
const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed',
  UNAUTHORIZED: 'Unauthorized access',
  AGENT_NOT_FOUND: 'Agent not found',
  TASK_NOT_FOUND: 'Task not found',
  DUPLICATE_EMAIL: 'Agent with this email already exists',
  INVALID_FILE_FORMAT: 'Invalid file format',
  FILE_TOO_LARGE: 'File size exceeds limit'
};

/**
 * Helper function to create test headers with JWT
 */
const createAuthHeaders = (token = SAMPLE_JWT_TOKEN) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

/**
 * Helper function to create multipart headers for file upload
 */
const createMultipartHeaders = (token = SAMPLE_JWT_TOKEN) => ({
  'Authorization': `Bearer ${token}`
  // Note: Don't set Content-Type for multipart, let the browser set it
});

/**
 * Generate a test JWT token with custom payload
 */
const generateTestToken = (payload = SAMPLE_USER) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(payload, TEST_CONFIG.JWT_SECRET, {
    expiresIn: TEST_CONFIG.JWT_EXPIRES_IN
  });
};

// Warning for production use
if (process.env.NODE_ENV === 'production') {
  console.warn('⚠️ WARNING: Testing constants are included in production build. Remove before deployment!');
}

module.exports = {
  SAMPLE_JWT_TOKEN,
  SAMPLE_USER,
  SAMPLE_AGENTS,
  SAMPLE_TASKS,
  TEST_ADMIN,
  TEST_CONFIG,
  SAMPLE_CSV_CONTENT,
  INVALID_CSV_CONTENT,
  HTTP_STATUS,
  ERROR_MESSAGES,
  createAuthHeaders,
  createMultipartHeaders,
  generateTestToken
};
