const { Profile, User, PensationInteraction, BatchTemplate, NfcDevice } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { deleteOldProfilePicture } = require('../middleware/upload');

// Get profile by user ID or external ID
exports.getProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const viewerId = req.user?.id; // Usuario que está viendo el perfil

    // Determinar si es un ID interno o external ID
    let whereClause;
    let targetUserId;
    
    if (userId.startsWith('u_')) {
      // Es un external ID
      const user = await User.findOne({ where: { externalId: userId } });
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      whereClause = { userId: user.id };
      targetUserId = user.id;
    } else {
      // Es un ID interno (para backward compatibility)
      whereClause = { userId: parseInt(userId) };
      targetUserId = parseInt(userId);
    }

    const profile = await Profile.findOne({
      where: whereClause,
      include: [{ model: User, as: 'user' }]
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Registrar vista del perfil (solo si no es el mismo usuario viendo su propio perfil)
    if (viewerId && viewerId !== targetUserId) {
      try {
        // Verificar si ya existe una vista del mismo usuario hoy
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const existingView = await PensationInteraction.findOne({
          where: {
            userId: viewerId,
            targetUserId: targetUserId,
            interactionType: 'profile_view',
            createdAt: {
              [Op.gte]: today,
              [Op.lt]: tomorrow
            }
          }
        });

        // Solo registrar si no existe una vista hoy
        if (!existingView) {
          await PensationInteraction.create({
            userId: viewerId,
            targetUserId: targetUserId,
            interactionType: 'profile_view',
            pensationId: profile.pensationId || 'web-view',
            metadata: {
              source: 'web',
              timestamp: new Date().toISOString(),
              userAgent: req.get('User-Agent')
            },
            success: true
          });
          logger.info(`Profile view registered: User ${viewerId} viewed profile ${targetUserId}`);
        } else {
          logger.info(`Profile view skipped (already viewed today): User ${viewerId} -> ${targetUserId}`);
        }
      } catch (interactionError) {
        // No fallar si no se puede registrar la interacción
        logger.warn('Failed to register profile view:', interactionError.message);
      }
    }

    // Si el usuario tiene un device Pensation, buscar template asociado
    let templateInfo = null;

    logger.warn(`Checking for device-specific template for user ${targetUserId} with pensationId ${profile.pensationId}`);
    if (profile.pensationId) {
      try {
        let template = null;
        // Buscar template por defecto o específico para este device
        
        logger.warn(`Searching for NFC device with pensationId ${profile.pensationId}`);
        const nfcDevice = await NfcDevice.findOne({
          where: { deviceId: profile.pensationId },
          include: [{
            model: BatchTemplate,
            as: 'template',
            required: false // No requiere template para encontrar el device
          }]
        });
        
        logger.warn(`Found NFC device for ${profile.pensationId}:`, nfcDevice.template);

        if (nfcDevice && nfcDevice.template) {
          template = nfcDevice.template;
          logger.info(`✅ Using device-specific template for ${profile.pensationId}: ${template.name} (ID: ${template.id})`);
        }
        
        if (!template) {
          template = await BatchTemplate.findOne({
            where: { isDefault: true, isActive: true },
            order: [['createdAt', 'DESC']]
          });
        }

        templateInfo = {
          id: template.id,
          name: template.name,
          description: template.description,
          embeddedWebUrl: template.embeddedWebUrl,
          webTitle: template.webTitle,
          webDescription: template.webDescription,
          webPosition: template.webPosition,
          bannerImageUrl: template.bannerImageUrl,
          bannerText: template.bannerText,
          bannerPosition: template.bannerPosition,
          bannerHeight: template.bannerHeight,
          colorPalette: template.colorPalette,
          customCSS: template.customCSS
        };
        logger.info(`Template found for user ${targetUserId}: ${template.name}`);
      } catch (templateError) {
        logger.warn('Failed to fetch template info:', templateError.message);
      }
    }

    res.json({
      success: true,
      data: {
        ...profile.toJSON(),
        templateInfo
      }
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
};

// Update profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Only allow user to update their own profile
    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    let profile = await Profile.findOne({ where: { userId } });

    // If there's a new profile picture, handle the old one
    if (req.processedFile && profile && profile.profilePicture) {
      deleteOldProfilePicture(profile.profilePicture);
    }

    // Prepare update data
    const updateData = { ...req.body };
    if (req.processedFile) {
      updateData.profilePicture = req.processedFile.filename;
    }

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await Profile.create({ userId, ...updateData });
    } else {
      // Update existing profile
      await profile.update(updateData);
    }

    // Fetch updated profile with user data
    const updatedProfile = await Profile.findOne({
      where: { userId },
      include: [{ model: User, as: 'user' }]
    });

    res.json({
      success: true,
      data: updatedProfile
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    next(error);
  }
};

// Add skill to profile
exports.addSkill = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { skill } = req.body;

    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const skills = profile.skills || [];
    if (!skills.includes(skill)) {
      skills.push(skill);
      await profile.update({ skills });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Add skill error:', error);
    next(error);
  }
};

// Remove skill from profile
exports.removeSkill = async (req, res, next) => {
  try {
    const { userId, skill } = req.params;

    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const skills = profile.skills || [];
    const index = skills.indexOf(skill);
    if (index > -1) {
      skills.splice(index, 1);
      await profile.update({ skills });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Remove skill error:', error);
    next(error);
  }
};

// Add interest to profile
exports.addInterest = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { interest } = req.body;

    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const interests = profile.interests || [];
    if (!interests.includes(interest)) {
      interests.push(interest);
      await profile.update({ interests });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Add interest error:', error);
    next(error);
  }
};

// Search profiles
exports.searchProfiles = async (req, res, next) => {
  try {
    const {
      q,
      skills,
      interests,
      industry,
      location,
      availability,
      page = 1,
      limit = 10
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    if (q) {
      where.$or = [
        { bio: { $like: `%${q}%` } },
        { title: { $like: `%${q}%` } },
        { company: { $like: `%${q}%` } }
      ];
    }

    if (industry) where.industry = industry;
    if (location) where.location = { $like: `%${location}%` };

    // Handle array filters
    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : [skills];
      where.skills = { $overlap: skillsArray };
    }

    if (interests) {
      const interestsArray = Array.isArray(interests) ? interests : [interests];
      where.interests = { $overlap: interestsArray };
    }

    if (availability) {
      const availabilityKeys = Array.isArray(availability) ? availability : [availability];
      availabilityKeys.forEach(key => {
        where[`availability.${key}`] = true;
      });
    }

    const { count, rows } = await Profile.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        where: { isActive: true },
        required: true
      }],
      limit: parseInt(limit),
      offset,
      distinct: true
    });

    res.json({
      success: true,
      data: {
        profiles: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Search profiles error:', error);
    next(error);
  }
};

// Update availability
exports.updateAvailability = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { availability } = req.body;

    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    await profile.update({ availability });

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Update availability error:', error);
    next(error);
  }
};

// Upload profile picture
exports.uploadProfilePicture = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Only allow user to update their own profile
    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    if (!req.processedFile) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    let profile = await Profile.findOne({ where: { userId } });

    // Delete old profile picture if exists
    if (profile && profile.profilePicture) {
      deleteOldProfilePicture(profile.profilePicture);
    }

    // Convert image to base64 data URI
    const fs = require('fs');
    const imageBuffer = fs.readFileSync(req.processedFile.path);
    const base64Image = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;

    if (!profile) {
      // Create profile if it doesn't exist
      profile = await Profile.create({ 
        userId, 
        profilePicture: base64Image
      });
    } else {
      // Update existing profile
      await profile.update({ profilePicture: base64Image });
    }

    // Delete the temp file since we're storing as base64
    fs.unlinkSync(req.processedFile.path);

    // Fetch updated profile with user data
    const updatedProfile = await Profile.findOne({
      where: { userId },
      include: [{ model: User, as: 'user' }]
    });

    res.json({
      success: true,
      data: {
        profile: updatedProfile,
        imageUrl: base64Image
      }
    });
  } catch (error) {
    logger.error('Upload profile picture error:', error);
    next(error);
  }
};
