const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  createAgent,
  getAgents,
  getAgent,
  updateAgent,
  deleteAgent,
  getDashboard,
  getAgentTasks
} = require('../controllers/agentController');
const router = express.Router();
const validateCreateAgent = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .toLowerCase(),
  body('mobileNumber')
    .matches(/^\+[1-9]\d{1,14}$/)
    .withMessage('Mobile number must be in E.164 format (e.g., +919876543210)'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];
const validateUpdateAgent = [
  param('id')
    .isMongoId()
    .withMessage('Invalid agent ID'),
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters')
    .trim(),
  body('mobileNumber')
    .optional()
    .matches(/^\+[1-9]\d{1,14}$/)
    .withMessage('Mobile number must be in E.164 format (e.g., +919876543210)')
];
const validateAgentId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid agent ID')
];
router.get('/dashboard', 
  authenticateToken, 
  requireAdmin, 
  getDashboard
);
router.get('/:agentId/tasks', 
  authenticateToken, 
  requireAdmin, 
  [
    param('agentId')
      .isMongoId()
      .withMessage('Invalid agent ID')
  ],
  getAgentTasks
);
router.post('/', 
  authenticateToken, 
  requireAdmin, 
  validateCreateAgent, 
  createAgent
);
router.get('/', 
  authenticateToken, 
  requireAdmin, 
  getAgents
);
router.get('/:id', 
  authenticateToken, 
  requireAdmin, 
  validateAgentId, 
  getAgent
);
router.put('/:id', 
  authenticateToken, 
  requireAdmin, 
  validateUpdateAgent, 
  updateAgent
);
router.delete('/:id', 
  authenticateToken, 
  requireAdmin, 
  validateAgentId, 
  deleteAgent
);
module.exports = router;
