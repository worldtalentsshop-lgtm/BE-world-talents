const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');

// All notification routes require authentication
router.use(authMiddleware.protect);

// Get user notifications
router.get('/', notificationController.getUserNotifications);

// Get unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Mark notification as read
router.put('/:id/read', notificationController.markAsRead);

// Mark all notifications as read
router.put('/read-all', notificationController.markAllAsRead);

// Handle connection request actions
router.post('/:id/connection-action', notificationController.handleConnectionAction);

// Create test notification
router.post('/test', notificationController.createTestNotification);

module.exports = router;
