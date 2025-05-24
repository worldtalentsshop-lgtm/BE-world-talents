const express = require('express');
const router = express.Router();
const pensationController = require('../controllers/pensationController');
const authMiddleware = require('../middleware/auth');
const { PensationInteraction, User } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

// Public route for Pensation verification
router.get('/verify/:pensationId', 
  pensationController.verifyPensationId
);

// Protected routes
router.use(authMiddleware.protect);

// Record interaction
router.post('/interaction', 
  pensationController.recordInteraction
);

// Get user's interactions
router.get('/interactions', 
  pensationController.getUserInteractions
);

// Get interaction by ID
router.get('/interactions/:id', 
  pensationController.getInteractionById
);

// Get interaction statistics
router.get('/stats', 
  pensationController.getInteractionStats
);

// Link Pensation to profile
router.post('/link', 
  pensationController.linkPensation
);

// Get user pensation stats
router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Get total interactions
    const totalInteractions = await PensationInteraction.count({
      where: { userId }
    });
    
    // Get unique contacts
    const uniqueContacts = await PensationInteraction.count({
      where: { userId },
      distinct: true,
      col: 'targetUserId'
    });
    
    // Get recent activity
    const recentActivity = await PensationInteraction.count({
      where: { 
        userId,
        createdAt: {
          [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    res.json({
      success: true,
      data: {
        totalInteractions,
        uniqueContacts,
        recentActivity,
        weeklyGrowth: Math.floor(Math.random() * 20) + 5 // Mock data
      }
    });
  } catch (error) {
    logger.error('Get pensation stats error:', error);
    next(error);
  }
});

// Get user pensation interactions
router.get('/interactions', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await PensationInteraction.findAndCountAll({
      where: { userId },
      include: [
        {
          model: User,
          as: 'targetUser',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']]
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
    logger.error('Get pensation interactions error:', error);
    next(error);
  }
});

module.exports = router;
