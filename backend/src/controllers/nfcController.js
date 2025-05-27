const express = require('express');
const router = express.Router();
const { Profile, User, NfcDevice } = require('../models');
const nfcHashService = require('../services/nfcHashService');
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
    
    // Validate device ID format
    if (!nfcHashService.validateDeviceId(pensationId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid device ID format'
      });
    }

    // Check if device exists in system
    const nfcDevice = await NfcDevice.findOne({
      where: { deviceId: pensationId },
      include: [{
        model: User,
        as: 'user',
        required: false,
        attributes: ['id', 'firstName', 'lastName', 'email'],
        include: [{
          model: Profile,
          as: 'profile',
          attributes: ['title', 'company', 'bio', 'profilePicture']
        }]
      }]
    });

    if (!nfcDevice) {
      return res.status(404).json({
        success: false,
        error: 'Device not found in system',
        data: {
          pensationId,
          isValid: false,
          isLinked: false
        }
      });
    }

    // Update usage statistics
    await nfcDevice.update({
      lastUsedAt: new Date(),
      usageCount: nfcDevice.usageCount + 1
    });

    res.json({
      success: true,
      data: {
        pensationId,
        isValid: true,
        isLinked: !!nfcDevice.user,
        isActive: nfcDevice.status === 'active',
        status: nfcDevice.status,
        deviceType: nfcDevice.deviceType,
        user: nfcDevice.user ? {
          id: nfcDevice.user.id,
          name: `${nfcDevice.user.firstName} ${nfcDevice.user.lastName}`,
          email: nfcDevice.user.email,
          profile: nfcDevice.user.profile
        } : null,
        profileUrl: nfcDevice.profileUrl,
        lastUsed: nfcDevice.lastUsedAt,
        usageCount: nfcDevice.usageCount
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