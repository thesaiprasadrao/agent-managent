const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { upload, uploadCSV, getJobStatus, getJobErrors } = require('../controllers/uploadController');
const router = express.Router();
router.post('/', authenticateToken, requireAdmin, upload, uploadCSV);
router.get('/status/:jobId', authenticateToken, requireAdmin, getJobStatus);
router.get('/errors/:jobId', authenticateToken, requireAdmin, getJobErrors);
module.exports = router;
