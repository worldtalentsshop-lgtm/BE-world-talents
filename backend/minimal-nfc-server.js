const express = require('express');
const cors = require('cors');

// Create a minimal Express app for testing
const app = express();

// CORS middleware
app.use(cors());

// Body parsing middleware
app.use(express.json());

// NFC Hash Service - simplified validation function
function validateDeviceId(deviceId) {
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

// NFC API endpoint to get pensation info (for AJAX calls)
app.get('/nfc/api/:pensationId', async (req, res) => {
  try {
    const { pensationId } = req.params;
    
    console.log(`📱 Checking pensation info for device: ${pensationId}`);
    
    // Validate pensation ID exists
    if (!pensationId) {
      console.log('❌ Request made without pensationId parameter');
      return res.status(400).json({
        success: false,
        error: 'Pensation ID is required'
      });
    }

    // Validate device ID format with better error messaging
    if (!validateDeviceId(pensationId)) {
      console.log(`❌ Invalid device ID format: ${pensationId}`);
      return res.status(400).json({
        success: false,
        error: 'Invalid device ID format',
        details: 'Device ID must contain letters, numbers, and hyphens only',
        receivedId: pensationId
      });
    }

    console.log(`✅ Device ID ${pensationId} passed validation`);

    // For testing, return a successful response
    console.log(`✅ Device ${pensationId} is available for linking`);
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
    console.error('❌ Get pensation info error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Minimal NFC test server running'
  });
});

// Start the server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Minimal NFC test server running on port ${PORT}`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/nfc/api/V1-2913488DCC7E`);
});
