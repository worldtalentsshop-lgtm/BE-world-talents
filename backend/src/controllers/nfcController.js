const express = require('express');
const router = express.Router();
const { Profile, User } = require('../models');
const logger = require('../utils/logger');

// Public NFC scan endpoint - redirects to frontend with pensation ID
exports.handleNFCScan = async (req, res, next) => {
  try {
    const { pensationId } = req.params;
    
    if (!pensationId) {
      return res.status(400).json({
        success: false,
        error: 'Pensation ID is required'
      });
    }

    // Log the scan attempt
    logger.info(`NFC scan detected for Pensation ID: ${pensationId}`);

    // Check if this Pensation ID already exists
    const existingProfile = await Profile.findOne({
      where: { pensationId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    if (existingProfile) {
      // Device is already linked - redirect to the user's profile
      return res.redirect(`${frontendUrl}/profile/${existingProfile.userId}?pensation=${pensationId}&action=view`);
    } else {
      // Device is not linked - redirect to setup page
      return res.redirect(`${frontendUrl}/pensation/setup?id=${pensationId}&source=nfc`);
    }
  } catch (error) {
    logger.error('NFC scan error:', error);
    
    // Redirect to error page with pensation ID for manual linking
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/pensation/setup?id=${req.params.pensationId}&error=scan_failed`);
  }
};

// API endpoint to get pensation info (for AJAX calls)
exports.getPensationInfo = async (req, res, next) => {
  try {
    const { pensationId } = req.params;
    
    const existingProfile = await Profile.findOne({
      where: { pensationId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    res.json({
      success: true,
      data: {
        pensationId,
        isLinked: !!existingProfile,
        user: existingProfile ? {
          id: existingProfile.user.id,
          name: `${existingProfile.user.firstName} ${existingProfile.user.lastName}`,
          email: existingProfile.user.email
        } : null
      }
    });
  } catch (error) {
    logger.error('Get pensation info error:', error);
    next(error);
  }
};

module.exports = {
  handleNFCScan: exports.handleNFCScan,
  getPensationInfo: exports.getPensationInfo
};