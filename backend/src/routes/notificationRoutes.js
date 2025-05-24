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

// Handle connection request
router.post('/:id/connection-action', notificationController.handleConnectionRequest);

// Send connection request
router.post('/connection-request', async (req, res, next) => {
  try {
    const { targetUserId, pensationId } = req.body;
    const fromUserId = req.user.id;
    
    // Check if connection already exists
    const { Contact } = require('../models');
    const existingConnection = await Contact.findOne({
      where: {
        [require('sequelize').Op.or]: [
          { userId: fromUserId, contactId: targetUserId },
          { userId: targetUserId, contactId: fromUserId }
        ]
      }
    });
    
    if (existingConnection) {
      return res.status(400).json({
        success: false,
        error: 'Connection already exists'
      });
    }
    
    // Check if request already sent
    const { Notification } = require('../models');
    const existingRequest = await Notification.findOne({
      where: {
        userId: targetUserId,
        fromUserId: fromUserId,
        type: 'connection_request',
        actionTaken: false
      }
    });
    
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        error: 'Connection request already sent'
      });
    }
    
    // Create notification
    const notification = await notificationController.createNotification({
      userId: targetUserId,
      fromUserId: fromUserId,
      type: 'connection_request',
      title: 'New Connection Request',
      message: `${req.user.firstName} ${req.user.lastName} wants to connect with you`,
      isActionRequired: true,
      data: {
        requesterId: fromUserId,
        requesterName: `${req.user.firstName} ${req.user.lastName}`,
        pensationId: pensationId,
        requestDate: new Date().toISOString()
      }
    });
    
    res.json({
      success: true,
      message: 'Connection request sent successfully',
      data: notification
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;