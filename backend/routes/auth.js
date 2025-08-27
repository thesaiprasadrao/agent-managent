const express = require('express');
const { body } = require('express-validator');
const { login, logout, getCurrentUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 1 })
    .withMessage('Password cannot be empty')
];
router.post('/login', loginValidation, login);
router.post('/logout', logout);
router.get('/me', authenticateToken, getCurrentUser);
router.get('/verify', authenticateToken, (req, res) => {
  res.status(200).json({
    success: true,
    authenticated: true,
    role: req.user.role
  });
});
module.exports = router;
