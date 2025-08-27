const { body, param, query } = require('express-validator');

/**
 * Validation rules for agent creation and updates
 */
const agentValidation = {
  create: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Name can only contain letters and spaces'),
    
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address')
      .isLength({ max: 255 })
      .withMessage('Email must not exceed 255 characters'),
    
    body('mobileNumber')
      .isMobilePhone('any', { strictMode: false })
      .withMessage('Please provide a valid mobile number')
      .isLength({ min: 10, max: 15 })
      .withMessage('Mobile number must be between 10 and 15 digits'),
    
    body('password')
      .isLength({ min: 6, max: 128 })
      .withMessage('Password must be between 6 and 128 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
  ],

  update: [
    param('id')
      .isMongoId()
      .withMessage('Invalid agent ID format'),
    
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Name can only contain letters and spaces'),
    
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address')
      .isLength({ max: 255 })
      .withMessage('Email must not exceed 255 characters'),
    
    body('mobileNumber')
      .optional()
      .isMobilePhone('any', { strictMode: false })
      .withMessage('Please provide a valid mobile number')
      .isLength({ min: 10, max: 15 })
      .withMessage('Mobile number must be between 10 and 15 digits'),
    
    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean value')
  ],

  delete: [
    param('id')
      .isMongoId()
      .withMessage('Invalid agent ID format')
  ]
};

/**
 * Validation rules for authentication
 */
const authValidation = {
  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address'),
    
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 1, max: 128 })
      .withMessage('Password length is invalid')
  ]
};

/**
 * Validation rules for task operations
 */
const taskValidation = {
  distribute: [
    body('agentIds')
      .optional()
      .isArray()
      .withMessage('Agent IDs must be an array')
      .custom((agentIds) => {
        if (agentIds && agentIds.length > 0) {
          return agentIds.every(id => /^[0-9a-fA-F]{24}$/.test(id));
        }
        return true;
      })
      .withMessage('All agent IDs must be valid MongoDB ObjectIds'),
    
    body('taskFilter')
      .optional()
      .isObject()
      .withMessage('Task filter must be an object')
  ],

  jobStatus: [
    param('jobId')
      .isUUID()
      .withMessage('Invalid job ID format')
  ]
};

/**
 * Validation rules for file uploads
 */
const uploadValidation = {
  csvUpload: [
    // File validation is handled by multer middleware
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description must not exceed 500 characters')
  ]
};

/**
 * Common validation rules for pagination
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sort')
    .optional()
    .isIn(['asc', 'desc', 'name', '-name', 'createdAt', '-createdAt'])
    .withMessage('Sort must be a valid sort option')
];

/**
 * Sanitization helpers
 */
const sanitizeInput = {
  /**
   * Remove HTML tags and dangerous characters
   */
  cleanString: (str) => {
    return str.replace(/<[^>]*>?/gm, '').trim();
  },

  /**
   * Normalize phone number format
   */
  normalizePhone: (phone) => {
    return phone.replace(/\D/g, '');
  }
};

module.exports = {
  agentValidation,
  authValidation,
  taskValidation,
  uploadValidation,
  paginationValidation,
  sanitizeInput
};
