const { User, Profile } = require('../models');
const logger = require('../utils/logger');

// Get all users (with optional filters)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      sort = '-createdAt',
      search,
      industry,
      location 
    } = req.query;

    const offset = (page - 1) * limit;
    const order = sort.startsWith('-') 
      ? [[sort.substring(1), 'DESC']] 
      : [[sort, 'ASC']];

    // Build where clause
    const where = { isActive: true };
    
    if (search) {
      where.$or = [
        { firstName: { $like: `%${search}%` } },
        { lastName: { $like: `%${search}%` } },
        { email: { $like: `%${search}%` } }
      ];
    }

    // Build profile where clause
    const profileWhere = {};
    if (industry) profileWhere.industry = industry;
    if (location) profileWhere.location = { $like: `%${location}%` };

    const { count, rows } = await User.findAndCountAll({
      where,
      include: [{
        model: Profile,
        as: 'profile',
        where: Object.keys(profileWhere).length > 0 ? profileWhere : undefined,
        required: Object.keys(profileWhere).length > 0
      }],
      limit: parseInt(limit),
      offset,
      order,
      distinct: true
    });

    res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    next(error);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      include: [{ model: Profile, as: 'profile' }]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get user by ID error:', error);
    next(error);
  }
};

// Update user
exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Only allow user to update their own profile
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own profile'
      });
    }

    const allowedFields = ['firstName', 'lastName', 'phoneNumber', 'profilePicture', 'theme'];
    const updateData = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        updateData[key] = req.body[key];
      }
    });

    // Validate theme value if provided
    if (updateData.theme && !['light', 'dark', 'auto'].includes(updateData.theme)) {
      return res.status(400).json({
        success: false,
        error: 'Theme must be one of: light, dark, auto'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    await user.update(updateData);

    const updatedUser = await User.findByPk(id, {
      include: [{ model: Profile, as: 'profile' }]
    });

    res.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    logger.error('Update user error:', error);
    next(error);
  }
};

// Delete user (soft delete)
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Only allow user to delete their own account
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own account'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Soft delete by setting isActive to false
    await user.update({ isActive: false });

    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    logger.error('Delete user error:', error);
    next(error);
  }
};

// Update user preferences (theme, settings)
exports.updateUserPreferences = async (req, res, next) => {
  try {
    const { theme } = req.body;
    
    // Validate theme value
    if (theme && !['light', 'dark', 'auto'].includes(theme)) {
      return res.status(400).json({
        success: false,
        error: 'Theme must be one of: light, dark, auto'
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update only preferences
    const updateData = {};
    if (theme !== undefined) updateData.theme = theme;

    await user.update(updateData);

    logger.info(`User ${req.user.id} updated preferences: ${JSON.stringify(updateData)}`);

    res.json({
      success: true,
      data: {
        theme: user.theme,
        message: 'Preferences updated successfully'
      }
    });
  } catch (error) {
    logger.error('Update user preferences error:', error);
    next(error);
  }
};

// Get user statistics
exports.getUserStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Contact, Event, EventAttendee, PensationInteraction } = require('../models');
    
    // Only allow user to view their own stats or public stats
    if (req.user.id !== parseInt(id)) {
      // Return limited public stats
      const publicStats = {
        profileViews: 0, // Placeholder
        connectionsCount: await Contact.count({ 
          where: { 
            $or: [
              { userId: id, status: 'accepted' },
              { contactId: id, status: 'accepted' }
            ]
          }
        }),
        eventsAttended: await EventAttendee.count({
          where: { userId: id, status: 'attended' }
        })
      };

      return res.json({
        success: true,
        data: publicStats
      });
    }

    // Return full stats for own profile
    const stats = {
      profileViews: 0, // Placeholder - implement profile view tracking
      connectionsCount: await Contact.count({ 
        where: { 
          $or: [
            { userId: id, status: 'accepted' },
            { contactId: id, status: 'accepted' }
          ]
        }
      }),
      pendingConnections: await Contact.count({
        where: { contactId: id, status: 'pending' }
      }),
      eventsOrganized: await Event.count({
        where: { organizerId: id }
      }),
      eventsAttended: await EventAttendee.count({
        where: { userId: id, status: 'attended' }
      }),
      pensationInteractions: await PensationInteraction.count({
        where: { userId: id }
      })
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get user stats error:', error);
    next(error);
  }
};
