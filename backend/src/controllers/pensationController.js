const { PensationInteraction, User, Profile, Contact, EventAttendee, NfcDevice } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const logger = require('../utils/logger');

// Record Pensation interaction
exports.recordInteraction = async (req, res, next) => {
  try {
    const {
      pensationId,
      interactionType,
      targetUserId,
      eventId,
      metadata,
      location
    } = req.body;

    const userId = req.user.id;

    // Validate target user if provided
    if (targetUserId) {
      const targetUser = await User.findByPk(targetUserId);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          error: 'Target user not found'
        });
      }
    }

    // Create interaction record
    const interaction = await PensationInteraction.create({
      pensationId,
      userId,
      interactionType,
      targetUserId,
      eventId,
      metadata,
      location,
      success: true
    });

    // Handle specific interaction types
    switch (interactionType) {
      case 'contact_exchange':
        if (targetUserId) {
          await this.createAutomaticConnection(userId, targetUserId);
        }
        break;
      case 'profile_share':
        // Track profile share analytics
        break;
      case 'event_checkin':
        // Handle event check-in logic
        if (eventId) {
          await this.handleEventCheckIn(userId, eventId);
        }
        break;
    }

    res.status(201).json({
      success: true,
      data: interaction
    });
  } catch (error) {
    logger.error('Record interaction error:', error);
    next(error);
  }
};

// Get user's Pensation interactions
exports.getUserInteractions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { 
      page = 1,
      limit = 10,
      interactionType,
      startDate,
      endDate
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { userId };

    if (interactionType) {
      where.interactionType = interactionType;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const { count, rows } = await PensationInteraction.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'targetUser',
          include: [{ model: Profile, as: 'profile' }]
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
      distinct: true
    });

    res.json({
      success: true,
      data: {
        interactions: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get user interactions error:', error);
    next(error);
  }
};

// Get interaction by ID
exports.getInteractionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const interaction = await PensationInteraction.findOne({
      where: { id, userId },
      include: [
        {
          model: User,
          as: 'targetUser',
          include: [{ model: Profile, as: 'profile' }]
        }
      ]
    });

    if (!interaction) {
      return res.status(404).json({
        success: false,
        error: 'Interaction not found'
      });
    }

    res.json({
      success: true,
      data: interaction
    });
  } catch (error) {
    logger.error('Get interaction by ID error:', error);
    next(error);
  }
};

// Get interaction statistics
exports.getInteractionStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const where = { userId };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    // Get interaction counts by type
    const interactionsByType = await PensationInteraction.findAll({
      where,
      attributes: ['interactionType', [sequelize.fn('COUNT', 'id'), 'count']],
      group: ['interactionType']
    });

    // Get total interactions
    const totalInteractions = await PensationInteraction.count({ where });

    // Get unique contacts made through Pensation
    const uniqueContacts = await PensationInteraction.count({
      where: {
        ...where,
        targetUserId: { [Op.ne]: null },
        interactionType: 'contact_exchange'
      },
      distinct: true,
      col: 'targetUserId'
    });

    res.json({
      success: true,
      data: {
        totalInteractions,
        uniqueContacts,
        interactionsByType: interactionsByType.reduce((acc, item) => {
          acc[item.interactionType] = item.dataValues.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    logger.error('Get interaction stats error:', error);
    next(error);
  }
};

// Verify Pensation ID
exports.verifyPensationId = async (req, res, next) => {
  try {
    const { pensationId } = req.params;

    const profile = await Profile.findOne({
      where: { pensationId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Pensation ID not found'
      });
    }

    res.json({
      success: true,
      data: {
        user: profile.user,
        profile: {
          id: profile.id,
          title: profile.title,
          company: profile.company,
          bio: profile.bio
        }
      }
    });
  } catch (error) {
    logger.error('Verify Pensation ID error:', error);
    next(error);
  }
};

// Link Pensation to profile
exports.linkPensation = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { pensationId, pensationType } = req.body;

    // Check if NFC device exists and is available
    const nfcDevice = await NfcDevice.findOne({
      where: { deviceId: pensationId }
    });

    if (!nfcDevice) {
      return res.status(404).json({
        success: false,
        error: 'NFC device not found in system'
      });
    }

    if (nfcDevice.status === 'disabled') {
      return res.status(400).json({
        success: false,
        error: 'NFC device is disabled'
      });
    }

    if (nfcDevice.userId && nfcDevice.userId !== userId) {
      return res.status(400).json({
        success: false,
        error: 'NFC device already linked to another user'
      });
    }

    // Update user's profile
    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Update profile with pensation info
    await profile.update({ 
      pensationId, 
      pensationType: pensationType || nfcDevice.deviceType 
    });

    // Get complete user information including external_id for frontend
    const user = await User.findByPk(userId, {
      attributes: ['id', 'external_id', 'externalId', 'firstName', 'lastName', 'email']
    });

    // 🎯 MEJORA: Usar ruta NFC pública para el perfil del dispositivo
    const profileUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/nfc/${pensationId}`;

    // Update NFC device
    await nfcDevice.update({
      userId,
      status: 'active',
      assignedAt: new Date(),
      activatedAt: new Date(),
      profileUrl
    });

    res.json({
      success: true,
      data: {
        profile,
        user: user ? {
          id: user.id,
          external_id: user.external_id || user.externalId,
          externalId: user.external_id || user.externalId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        } : null,
        nfcDevice: {
          deviceId: nfcDevice.deviceId,
          deviceType: nfcDevice.deviceType,
          status: nfcDevice.status,
          profileUrl: nfcDevice.profileUrl
        }
      }
    });
  } catch (error) {
    logger.error('Link Pensation error:', error);
    next(error);
  }
};

// Helper function to create automatic connection
exports.createAutomaticConnection = async (userId, targetUserId) => {
  try {
    // Check if connection already exists
    const existingContact = await Contact.findOne({
      where: {
        [Op.or]: [
          { userId, contactId: targetUserId },
          { userId: targetUserId, contactId: userId }
        ]
      }
    });

    if (!existingContact) {
      // Create automatic connection
      await Contact.create({
        userId,
        contactId: targetUserId,
        status: 'accepted',
        pensationConnection: true,
        connectionType: 'professional',
        notes: 'Connected via Pensation',
        metDate: new Date()
      });
    }
  } catch (error) {
    logger.error('Create automatic connection error:', error);
  }
};

// Helper function to handle event check-in
exports.handleEventCheckIn = async (userId, eventId) => {
  try {
    const attendance = await EventAttendee.findOne({
      where: { userId, eventId }
    });

    if (attendance) {
      await attendance.update({
        status: 'attended',
        checkedInAt: new Date(),
        pensationCheckIn: true
      });
    }
  } catch (error) {
    logger.error('Handle event check-in error:', error);
  }
};
