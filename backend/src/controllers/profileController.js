const { Profile, User } = require('../models');
const logger = require('../utils/logger');
const { deleteOldProfilePicture } = require('../middleware/upload');

// Get profile by user ID
exports.getProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const profile = await Profile.findOne({
      where: { userId },
      include: [{ model: User, as: 'user' }]
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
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
