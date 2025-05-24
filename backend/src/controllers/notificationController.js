const { Notification, User, Profile } = require('../models');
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
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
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
      data: notification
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
      where: { userId, isRead: false }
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

// Handle connection request action
exports.handleConnectionRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: { 
        id, 
        userId, 
        type: 'connection_request',
        isActionRequired: true,
        actionTaken: false
      }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Connection request not found or already processed'
      });
    }

    if (action === 'accept') {
      // Create contact relationship
      const { Contact } = require('../models');
      await Contact.create({
        userId: notification.fromUserId,
        contactId: userId,
        status: 'accepted',
        connectionType: 'professional',
        notes: 'Connected via World Talents'
      });

      // Create mutual connection
      await Contact.create({
        userId: userId,
        contactId: notification.fromUserId,
        status: 'accepted',
        connectionType: 'professional',
        notes: 'Connected via World Talents'
      });

      // Notify the sender that request was accepted
      await this.createNotification({
        userId: notification.fromUserId,
        fromUserId: userId,
        type: 'connection_accepted',
        title: 'Connection Accepted!',
        message: `${req.user.firstName} ${req.user.lastName} accepted your connection request`,
        data: { userId: userId }
      });
    }

    // Update notification
    await notification.update({
      isRead: true,
      actionTaken: true,
      data: { ...notification.data, action, actionDate: new Date() }
    });

    res.json({
      success: true,
      message: `Connection request ${action}ed successfully`
    });

  } catch (error) {
    logger.error('Handle connection request error:', error);
    next(error);
  }
};

module.exports = {
  getUserNotifications: exports.getUserNotifications,
  markAsRead: exports.markAsRead,
  markAllAsRead: exports.markAllAsRead,
  getUnreadCount: exports.getUnreadCount,
  createNotification: exports.createNotification,
  handleConnectionRequest: exports.handleConnectionRequest
};