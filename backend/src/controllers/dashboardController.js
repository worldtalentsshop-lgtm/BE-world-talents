const { Profile, User, Contact, PensationInteraction, Notification } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const DeviceNotificationService = require('../services/deviceNotificationService');

// Get dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get profile data
    const profile = await Profile.findOne({
      where: { userId },
      include: [{ model: User, as: 'user' }]
    });

    // Get total connections (contacts where user is either userId or contactId)
    const totalConnections = await Contact.count({
      where: {
        [Op.or]: [
          { userId: userId },
          { contactId: userId }
        ],
        status: 'accepted'
      }
    });

    // Get total Pensation interactions
    const totalInteractions = await PensationInteraction.count({
      where: {
        [Op.or]: [
          { userId: userId },
          { targetUserId: userId }
        ]
      }
    });

    // Get recent interactions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentInteractions = await PensationInteraction.findAll({
      where: {
        [Op.or]: [
          { userId: userId },
          { targetUserId: userId }
        ],
        createdAt: {
          [Op.gte]: thirtyDaysAgo
        }
      },
      include: [
        { model: User, as: 'user', include: [{ model: Profile, as: 'profile' }] },
        { model: User, as: 'targetUser', include: [{ model: Profile, as: 'profile' }] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Calculate profile views (based on interactions where user is target)
    const profileViews = await PensationInteraction.count({
      where: {
        targetUserId: userId,
        interactionType: 'profile_view'
      }
    });

    // Get pending connection requests
    const pendingRequests = await Contact.count({
      where: {
        contactId: userId,
        status: 'pending'
      }
    });

    // Get unread notifications
    const unreadNotifications = await Notification.count({
      where: {
        userId: userId,
        isRead: false
      }
    });

    // 📱 Obtener estado del dispositivo NFC del usuario
    const deviceStatus = await DeviceNotificationService.getUserDeviceStatus(userId);

    // 🔔 Obtener notificaciones de dispositivo pendientes
    const deviceNotifications = await DeviceNotificationService.getDeviceNotifications(userId);

    // Calculate detailed networking statistics
    const contactsExchanged = await PensationInteraction.count({
      where: {
        [Op.or]: [
          { userId: userId },
          { targetUserId: userId }
        ],
        interactionType: 'contact_exchange'
      }
    });

    const eventsAttended = await PensationInteraction.count({
      where: {
        userId: userId,
        interactionType: 'event_checkin'
      }
    });

    const profileShares = await PensationInteraction.count({
      where: {
        userId: userId,
        interactionType: 'profile_share'
      }
    });

    res.json({
      success: true,
      data: {
        profile,
        stats: {
          totalConnections,
          totalInteractions,
          profileViews,
          recentInteractionsCount: recentInteractions.length,
          pendingRequests,
          unreadNotifications,
          deviceActive: !!profile?.pensationId,
          // Detailed networking statistics
          contactsExchanged,
          eventsAttended,
          profileShares
        },
        // 📱 Estado del dispositivo NFC
        deviceStatus,
        // 🔔 Notificaciones específicas de dispositivo
        deviceNotifications,
        recentInteractions: recentInteractions.map(interaction => ({
          id: interaction.id,
          type: interaction.interactionType,
          date: interaction.createdAt,
          user: interaction.userId === userId ? interaction.targetUser : interaction.user,
          location: interaction.location,
          notes: interaction.notes
        }))
      }
    });

  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    next(error);
  }
};

// Get user device status (specific endpoint)
exports.getUserDeviceStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const deviceStatus = await DeviceNotificationService.getUserDeviceStatus(userId);
    const deviceNotifications = await DeviceNotificationService.getDeviceNotifications(userId);

    res.json({
      success: true,
      data: {
        deviceStatus,
        notifications: deviceNotifications,
        hasAlert: deviceStatus.isDisabled || deviceNotifications.length > 0
      }
    });

  } catch (error) {
    logger.error('Get user device status error:', error);
    next(error);
  }
};
