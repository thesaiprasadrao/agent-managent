const express = require('express');
const { param, body } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  distributeTasks,
  getTaskStats,
  getAllTasksForExport,
  fixTaskTimestamps,
  fixTaskStatus,
  updateTaskStatus
} = require('../controllers/taskController');
const router = express.Router();
router.post('/distribute', 
  authenticateToken, 
  requireAdmin, 
  distributeTasks
);
router.get('/stats', 
  authenticateToken, 
  requireAdmin, 
  getTaskStats
);
router.get('/export', 
  authenticateToken, 
  requireAdmin, 
  getAllTasksForExport
);
router.post('/fix-timestamps', 
  authenticateToken, 
  requireAdmin, 
  fixTaskTimestamps
);
router.post('/fix-status', 
  authenticateToken, 
  requireAdmin, 
  fixTaskStatus
);
router.put('/:id/status', 
  authenticateToken, 
  requireAdmin,
  [
    param('id').isMongoId().withMessage('Invalid task ID'),
    body('status').isIn(['unassigned', 'assigned', 'in_progress', 'completed', 'cancelled'])
      .withMessage('Status must be one of: unassigned, assigned, in_progress, completed, cancelled')
  ],
  updateTaskStatus
);
module.exports = router;
