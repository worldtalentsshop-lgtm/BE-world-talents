const { Profile, User, Contact, PensationInteraction, Notification } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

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
          deviceActive: !!profile?.pensationId
        },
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
