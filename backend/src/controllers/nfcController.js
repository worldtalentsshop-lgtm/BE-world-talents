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

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    // PRIORIDAD 1: Verificar en sistema NFC (gestión de estados)
    const nfcDevice = await NfcDevice.findOne({
      where: { deviceId: pensationId },
      include: [{
        model: User,
        as: 'user',
        required: false,
        attributes: ['id', 'external_id', 'firstName', 'lastName', 'email']
      }]
    });

    if (nfcDevice) {
      // Verificar si el dispositivo está deshabilitado
      if (nfcDevice.status === 'disabled') {
        logger.warn(`Blocked scan attempt for disabled device: ${pensationId}`);
        return res.redirect(`${frontendUrl}/pensation/disabled?id=${pensationId}`);
      }

      // Si tiene usuario asignado, redirigir al perfil usando external_id
      if (nfcDevice.user) {
        const externalId = nfcDevice.user.dataValues?.external_id || nfcDevice.user.get('external_id');
        const userId = externalId || nfcDevice.user.id;
        return res.redirect(`${frontendUrl}/profile/${userId}?pensation=${pensationId}&action=view`);
      } else {
        // Dispositivo disponible, redirigir a setup
        return res.redirect(`${frontendUrl}/pensation/setup?id=${pensationId}&source=nfc`);
      }
    }

    // PRIORIDAD 2: Sistema legacy (Profile.pensationId)
    const existingProfile = await Profile.findOne({
      where: { pensationId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'external_id', 'firstName', 'lastName', 'email']
      }]
    });

    if (existingProfile) {
      // Device is already linked in legacy system - redirect using external_id
      const externalId = existingProfile.user.dataValues?.external_id || existingProfile.user.get('external_id');
      const userId = externalId || existingProfile.userId;
      return res.redirect(`${frontendUrl}/profile/${userId}?pensation=${pensationId}&action=view`);
    } else {
      // Device not found in any system - redirect to error
      return res.redirect(`${frontendUrl}/pensation/setup?id=${pensationId}&error=device_not_found`);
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
    
    logger.info(`Checking pensation info for device: ${pensationId}`);
    
    // Validate pensation ID exists
    if (!pensationId) {
      logger.warn('Request made without pensationId parameter');
      return res.status(400).json({
        success: false,
        error: 'Pensation ID is required'
      });
    }

    // Validate device ID format with better error messaging
    if (!nfcHashService.validateDeviceId(pensationId)) {
      logger.warn(`Invalid device ID format: ${pensationId}`);
      return res.status(400).json({
        success: false,
        error: 'Invalid device ID format',
        details: 'Device ID must contain letters, numbers, and hyphens only',
        receivedId: pensationId
      });
    }

    logger.info(`Device ID ${pensationId} passed validation`);

    // PRIORIDAD 1: Verificar si el dispositivo existe en la tabla NfcDevice (sistema nuevo)
    const nfcDevice = await NfcDevice.findOne({
      where: { deviceId: pensationId },
      include: [{
        model: User,
        as: 'user',
        required: false,
        attributes: ['id', 'external_id', 'firstName', 'lastName', 'email'],
        include: [{
          model: Profile,
          as: 'profile',
          attributes: ['title', 'company', 'bio', 'profilePicture']
        }]
      }]
    });

    if (nfcDevice) {
      logger.info(`Device ${pensationId} found in NFC devices table with status: ${nfcDevice.status}`);
      
      // CASO 1: Dispositivo DESHABILITADO
      if (nfcDevice.status === 'disabled') {
        logger.warn(`Device ${pensationId} is disabled - blocking access`);
        return res.json({
          success: true,
          data: {
            pensationId,
            isValid: false,
            isLinked: !!nfcDevice.user,
            isActive: false,
            status: 'disabled',
            deviceType: nfcDevice.deviceType,
            user: null, // NO mostrar información del usuario si está deshabilitado
            message: 'This device has been disabled by an administrator',
            lastUsed: nfcDevice.lastUsedAt,
            usageCount: nfcDevice.usageCount
          }
        });
      }
      
      // CASO 2: Dispositivo con usuario asignado
      if (nfcDevice.user) {
        // Debug logging simplificado
        const externalId = nfcDevice.user.dataValues?.external_id || nfcDevice.user.get('external_id');
        console.log('🔍 External ID found:', externalId);
        
        // Actualizar estadísticas de uso
        await nfcDevice.update({
          lastUsedAt: new Date(),
          usageCount: nfcDevice.usageCount + 1,
          status: 'active' // Asegurar que dispositivos con usuario estén marcados como activos
        });

        return res.json({
          success: true,
          data: {
            pensationId,
            isValid: true,
            isLinked: true,
            isActive: true,
            status: 'active',
            deviceType: nfcDevice.deviceType,
            user: {
              id: externalId || nfcDevice.user.id, // Usar external_id como ID público
              internalId: nfcDevice.user.id, // Mantener ID interno para logs
              externalId: externalId,
              name: `${nfcDevice.user.firstName} ${nfcDevice.user.lastName}`,
              email: nfcDevice.user.email,
              profile: nfcDevice.user.profile
            },
            profileUrl: nfcDevice.profileUrl,
            lastUsed: nfcDevice.lastUsedAt,
            usageCount: nfcDevice.usageCount
          }
        });
      }
      
      // CASO 3: Dispositivo disponible (sin usuario)
      // Actualizar estadísticas de uso
      await nfcDevice.update({
        lastUsedAt: new Date(),
        usageCount: nfcDevice.usageCount + 1
      });

      return res.json({
        success: true,
        data: {
          pensationId,
          isValid: true,
          isLinked: false,
          isActive: false,
          status: nfcDevice.status, // available, assigned, etc.
          deviceType: nfcDevice.deviceType,
          user: null,
          profileUrl: nfcDevice.profileUrl,
          lastUsed: nfcDevice.lastUsedAt,
          usageCount: nfcDevice.usageCount
        }
      });
    }

    // PRIORIDAD 2: Sistema legacy - buscar en Profile.pensationId
    const existingProfile = await Profile.findOne({
      where: { pensationId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'external_id', 'firstName', 'lastName', 'email']
      }]
    });

    if (existingProfile) {
      logger.info(`Device ${pensationId} found in legacy system (profile)`);
      return res.json({
        success: true,
        data: {
          pensationId,
          isValid: true,
          isLinked: true,
          isActive: true,
          status: 'linked_legacy',
          deviceType: existingProfile.pensationType || 'professional',
          user: {
            id: existingProfile.user.dataValues?.external_id || existingProfile.user.get('external_id') || existingProfile.user.id,
            internalId: existingProfile.user.id, 
            externalId: existingProfile.user.dataValues?.external_id || existingProfile.user.get('external_id'),
            name: `${existingProfile.user.firstName} ${existingProfile.user.lastName}`,
            email: existingProfile.user.email,
            profile: {
              title: existingProfile.title,
              company: existingProfile.company,
              bio: existingProfile.bio,
              profilePicture: existingProfile.profilePicture
            }
          },
          lastUsed: new Date(),
          usageCount: 1
        }
      });
    }

    // PRIORIDAD 3: Dispositivo no encontrado en ningún sistema
    logger.warn(`Device ${pensationId} not found in database - only pre-registered devices are valid`);
    return res.json({
      success: true,
      data: {
        pensationId,
        isValid: false,
        isLinked: false,
        isActive: false,
        status: 'unregistered',
        deviceType: 'professional',
        user: null,
        lastUsed: null,
        usageCount: 0,
        message: 'Device not found in system. Only pre-registered devices are valid.'
      }
    });
  } catch (error) {
    logger.error('Get pensation info error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

module.exports = {
  handleNFCScan: exports.handleNFCScan,
  getPensationInfo: exports.getPensationInfo
};