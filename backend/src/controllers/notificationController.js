const { Notification, User, Profile, Contact } = require('../models');
const logger = require('../utils/logger');

// Get user notifications
exports.getUserNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    
    const offset = (page - 1) * limit;
    const where = { userId };
    
    if (unreadOnly === 'true') {
      where.isRead = false;
    }

    const { count, rows } = await Notification.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'fromUser',
        include: [{ model: Profile, as: 'profile' }]
      }],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        notifications: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Get user notifications error:', error);
    next(error);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: { id, userId }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    await notification.update({ isRead: true });

    res.json({
      success: true,
      data: { notification }
    });

  } catch (error) {
    logger.error('Mark notification as read error:', error);
    next(error);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });

  } catch (error) {
    logger.error('Mark all notifications as read error:', error);
    next(error);
  }
};

// Get unread notification count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id;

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
    logger.error('Get unread count error:', error);
    next(error);
  }
};

// Create notification (helper function)
exports.createNotification = async (notificationData) => {
  try {
    const notification = await Notification.create(notificationData);
    logger.info(`Notification created: ${notification.type} for user ${notification.userId}`);
    return notification;
  } catch (error) {
    logger.error('Create notification error:', error);
    throw error;
  }
};

// Handle connection request actions from notifications
exports.handleConnectionAction = async (req, res, next) => {
  try {
    const { id } = req.params; // notification ID
    const { action } = req.body; // 'accept' or 'reject'
    const userId = req.user.id;

    // Find the notification
    const notification = await Notification.findOne({
      where: { id, userId, type: 'connection_request' }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Connection request notification not found'
      });
    }

    const { contactId, requesterId } = notification.data;

    // Find the contact request
    const contact = await Contact.findByPk(contactId);
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact request not found'
      });
    }

    if (action === 'accept') {
      // Accept the connection
      await contact.update({ status: 'accepted' });
      
      // Create notification for the requester
      await Notification.create({
        userId: requesterId,
        fromUserId: userId,
        type: 'connection_accepted',
        title: 'Conexión aceptada',
        message: `${req.user.firstName} ${req.user.lastName} ha aceptado tu solicitud de conexión`,
        data: {
          acceptedBy: userId,
          contactId: contact.id
        },
        isRead: false
      });

      // Mark original notification as handled
      await notification.update({ 
        isRead: true,
        data: {
          ...notification.data,
          actionTaken: 'accepted',
          actionDate: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Connection accepted successfully'
      });

    } else if (action === 'reject') {
      // Reject the connection
      await contact.update({ status: 'rejected' });

      // Mark notification as handled
      await notification.update({ 
        isRead: true,
        data: {
          ...notification.data,
          actionTaken: 'rejected',
          actionDate: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Connection request rejected'
      });

    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid action. Must be "accept" or "reject"'
      });
    }

  } catch (error) {
    logger.error('Handle connection action error:', error);
    next(error);
  }
};

// Create test notification
exports.createTestNotification = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { type = 'system', title, message } = req.body;

    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      isRead: false,
      isActionRequired: false
    });

    res.json({
      success: true,
      data: { notification }
    });

  } catch (error) {
    logger.error('Create test notification error:', error);
    next(error);
  }
};
