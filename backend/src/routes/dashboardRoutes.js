const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// Protected routes
router.use(authMiddleware.protect);

// Get dashboard statistics
router.get('/stats', dashboardController.getDashboardStats);

// Get user device status
router.get('/device-status', dashboardController.getUserDeviceStatus);

// Get unread notifications count (redirect to notifications)
router.get('/unread-count', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { Notification } = require('../models');

    const count = await Notification.count({
      where: {
        userId: userId,
        isRead: false
      }
    });

    res.json({
      success: true,
      data: { count }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
