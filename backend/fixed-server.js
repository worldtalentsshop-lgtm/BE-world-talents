const express = require('express');
const cors = require('cors');
const path = require('path');

// Initialize Express app
const app = express();

// CORS middleware
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files middleware
app.use('/api/uploads', express.static(path.join(__dirname, '../uploads')));

// Simplified NFC Hash Service
const nfcHashService = {
  validateDeviceId(deviceId) {
    // Validar que no esté vacío
    if (!deviceId || typeof deviceId !== 'string') {
      return false;
    }
    
    // Formato más flexible: permite diferentes prefijos y longitudes
    // Ejemplos válidos: PEN-ABC123456789, V1-2913488DCC7E, TEST-123, KID-ABCDEF
    const formatRegex = /^[A-Z0-9]+-[A-F0-9]+$/i;
    
    // Validar longitud mínima y máxima
    const minLength = 5; // ej: A-1
    const maxLength = 50; // límite razonable
    
    return formatRegex.test(deviceId) && 
           deviceId.length >= minLength && 
           deviceId.length <= maxLength;
  }
};

// Simple logger
const logger = {
  info: (msg) => console.log(`ℹ️  ${new Date().toISOString()} - ${msg}`),
  warn: (msg) => console.log(`⚠️  ${new Date().toISOString()} - ${msg}`),
  error: (msg) => console.log(`❌ ${new Date().toISOString()} - ${msg}`)
};

// NFC Controller functions
const handleNFCScan = async (req, res) => {
  try {
    const { pensationId } = req.params;
    
    if (!pensationId) {
      return res.status(400).json({
        success: false,
        error: 'Pensation ID is required'
      });
    }

    logger.info(`NFC scan detected for Pensation ID: ${pensationId}`);

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    
    // For now, redirect to setup page since we don't have database
    return res.redirect(`${frontendUrl}/pensation/setup?id=${pensationId}&source=nfc`);
  } catch (error) {
    logger.error('NFC scan error:', error);
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/pensation/setup?id=${req.params.pensationId}&error=scan_failed`);
  }
};

const getPensationInfo = async (req, res) => {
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

    // Since we don't have database connection, return available status
    logger.info(`Device ${pensationId} is available for linking`);
    return res.json({
      success: true,
      data: {
        pensationId,
        isValid: true,
        isLinked: false,
        isActive: false,
        status: 'available',
        deviceType: 'professional',
        user: null,
        lastUsed: null,
        usageCount: 0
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

// Public NFC routes
app.get('/nfc/:pensationId', handleNFCScan);
app.get('/nfc/api/:pensationId', getPensationInfo);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'World Talents Backend - NFC Fixed Version'
  });
});

// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to World Talents API - NFC Fixed Version',
    version: '1.0.0-nfc-fix',
    fixApplied: 'Device ID validation now supports flexible formats like V1-2913488DCC7E',
    endpoints: {
      nfc: '/nfc/:pensationId',
      nfcApi: '/nfc/api/:pensationId',
      health: '/health'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  logger.info(`🚀 World Talents Backend (NFC Fixed) running on port ${PORT}`);
  logger.info(`🧪 Test your device: http://localhost:${PORT}/nfc/api/V1-2913488DCC7E`);
  console.log('');
  console.log('🎯 FIX APLICADO:');
  console.log('   ✅ Validador de formato de dispositivo NFC actualizado');  
  console.log('   ✅ Ahora acepta formatos como V1-2913488DCC7E');
  console.log('   ✅ Soporte para prefijos flexibles (V1, PEN, TEST, etc.)');
  console.log('   ✅ Logging mejorado para debugging');
  console.log('');
});

module.exports = app;
