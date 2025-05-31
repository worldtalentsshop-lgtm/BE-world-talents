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

// Simplified Phone Service
const PhoneService = {
  // Base de datos de países con códigos de teléfono y patrones de validación
  COUNTRIES: {
    'US': { name: 'United States', dialCode: '+1', pattern: /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/, example: '+14155552345' },
    'CA': { name: 'Canada', dialCode: '+1', pattern: /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/, example: '+14165551234' },
    'GB': { name: 'United Kingdom', dialCode: '+44', pattern: /^\+44[1-9]\d{8,9}$/, example: '+441234567890' },
    'ES': { name: 'Spain', dialCode: '+34', pattern: /^\+34[6-9]\d{8}$/, example: '+34612345678' },
    'AR': { name: 'Argentina', dialCode: '+54', pattern: /^\+54(11|[2-9]\d)[0-9]{8}$/, example: '+541123456789' },
    'MX': { name: 'Mexico', dialCode: '+52', pattern: /^\+52[1-9]\d{9}$/, example: '+525512345678' },
    'BR': { name: 'Brazil', dialCode: '+55', pattern: /^\+55[1-9]{2}9?\d{8}$/, example: '+5511987654321' },
    'CO': { name: 'Colombia', dialCode: '+57', pattern: /^\+57[1-8]\d{9}$/, example: '+573001234567' },
    'PE': { name: 'Peru', dialCode: '+51', pattern: /^\+51[1-9]\d{8}$/, example: '+51987654321' },
    'CL': { name: 'Chile', dialCode: '+56', pattern: /^\+56[2-9]\d{8}$/, example: '+56987654321' },
    'DE': { name: 'Germany', dialCode: '+49', pattern: /^\+49[1-9]\d{10,11}$/, example: '+4915712345678' },
    'FR': { name: 'France', dialCode: '+33', pattern: /^\+33[1-9]\d{8}$/, example: '+33123456789' },
    'IT': { name: 'Italy', dialCode: '+39', pattern: /^\+39[0-9]{10}$/, example: '+391234567890' },
    'JP': { name: 'Japan', dialCode: '+81', pattern: /^\+81[1-9]\d{9}$/, example: '+8190123456789' },
    'CN': { name: 'China', dialCode: '+86', pattern: /^\+86[1]\d{10}$/, example: '+8613812345678' },
    'IN': { name: 'India', dialCode: '+91', pattern: /^\+91[6-9]\d{9}$/, example: '+919876543210' },
    'AU': { name: 'Australia', dialCode: '+61', pattern: /^\+61[2-478]\d{8}$/, example: '+61412345678' }
  },

  getAllCountries() {
    return Object.entries(this.COUNTRIES).map(([code, data]) => ({
      code,
      name: data.name,
      dialCode: data.dialCode,
      example: data.example
    })).sort((a, b) => a.name.localeCompare(b.name));
  },

  validatePhoneNumber(phoneNumber, countryCode) {
    if (!phoneNumber || !countryCode) {
      return { isValid: false, error: 'Phone number and country code are required' };
    }

    const country = this.COUNTRIES[countryCode.toUpperCase()];
    if (!country) {
      return { isValid: false, error: `Unsupported country code: ${countryCode}` };
    }

    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
    
    if (!country.pattern.test(cleanPhone)) {
      return {
        isValid: false,
        error: `Invalid phone number format for ${country.name}. Expected format: ${country.example}`
      };
    }

    return {
      isValid: true,
      formattedNumber: cleanPhone,
      country: country
    };
  }
};

// Simplified NFC Hash Service
const nfcHashService = {
  validateDeviceId(deviceId) {
    if (!deviceId || typeof deviceId !== 'string') {
      return false;
    }
    
    const formatRegex = /^[A-Z0-9]+-[A-F0-9]+$/i;
    const minLength = 5;
    const maxLength = 50;
    
    return formatRegex.test(deviceId) && 
           deviceId.length >= minLength && 
           deviceId.length <= maxLength;
  }
};

// Simple in-memory storage for testing
const testUsers = new Map();
const testPhoneNumbers = new Set();

// Simple logger
const logger = {
  info: (msg) => console.log(`ℹ️  ${new Date().toISOString()} - ${msg}`),
  warn: (msg) => console.log(`⚠️  ${new Date().toISOString()} - ${msg}`),
  error: (msg) => console.log(`❌ ${new Date().toISOString()} - ${msg}`)
};

// Auth Controller functions
const registerUser = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phoneNumber, country, countryName } = req.body;

    logger.info(`Registration attempt for email: ${email}`);

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, first name, and last name are required',
        field: 'required'
      });
    }

    // Check if user already exists by email
    if (testUsers.has(email)) {
      logger.warn(`Registration failed: Email ${email} already exists`);
      return res.status(400).json({
        success: false,
        error: 'A user already exists with this email address',
        field: 'email'
      });
    }

    // Validate and normalize phone number if provided
    let normalizedPhone = null;
    if (phoneNumber && phoneNumber.trim() !== '') {
      if (!country) {
        return res.status(400).json({
          success: false,
          error: 'Country is required when phone number is provided',
          field: 'country'
        });
      }

      const validation = PhoneService.validatePhoneNumber(phoneNumber, country);
      if (!validation.isValid) {
        logger.warn(`Registration failed: Invalid phone number ${phoneNumber} for country ${country}`);
        return res.status(400).json({
          success: false,
          error: validation.error,
          field: 'phoneNumber'
        });
      }

      normalizedPhone = validation.formattedNumber;

      // Check if phone number already exists
      if (testPhoneNumbers.has(normalizedPhone)) {
        logger.warn(`Registration failed: Phone number ${normalizedPhone} already exists`);
        return res.status(400).json({
          success: false,
          error: 'A user already exists with this phone number',
          field: 'phoneNumber'
        });
      }
    }

    // Create user
    const user = {
      id: Date.now(),
      email,
      firstName,
      lastName,
      phoneNumber: normalizedPhone,
      country: country ? country.toUpperCase() : null,
      countryName,
      createdAt: new Date().toISOString()
    };

    // Store user
    testUsers.set(email, user);
    if (normalizedPhone) {
      testPhoneNumbers.add(normalizedPhone);
    }

    logger.info(`User registered successfully: ${email} (Phone: ${normalizedPhone || 'none'})`);

    res.status(201).json({
      success: true,
      data: {
        user: user,
        message: 'User registered successfully'
      }
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

const getCountries = async (req, res) => {
  try {
    const countries = PhoneService.getAllCountries();
    
    logger.info(`Countries list requested - returning ${countries.length} countries`);
    
    res.json({
      success: true,
      data: countries
    });
  } catch (error) {
    logger.error('Get countries error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

const validatePhone = async (req, res) => {
  try {
    const { phoneNumber, country } = req.body;
    
    if (!phoneNumber || !country) {
      return res.status(400).json({
        success: false,
        error: 'Phone number and country are required'
      });
    }
    
    const validation = PhoneService.validatePhoneNumber(phoneNumber, country);
    
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }
    
    logger.info(`Phone validation successful: ${phoneNumber} (${country})`);
    
    res.json({
      success: true,
      data: {
        isValid: true,
        formattedNumber: validation.formattedNumber,
        country: validation.country
      }
    });
  } catch (error) {
    logger.error('Phone validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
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
    
    if (!pensationId) {
      logger.warn('Request made without pensationId parameter');
      return res.status(400).json({
        success: false,
        error: 'Pensation ID is required'
      });
    }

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

// Auth routes
app.post('/api/auth/register', registerUser);
app.get('/api/auth/countries', getCountries);
app.post('/api/auth/validate-phone', validatePhone);

// Dashboard routes
const dashboardRoutes = require('./src/routes/dashboardRoutes');
app.use('/api/dashboard', dashboardRoutes);

// Notifications routes
const notificationRoutes = require('./src/routes/notificationRoutes');
app.use('/api/notifications', notificationRoutes);

// NFC Admin routes
const nfcAdminRoutes = require('./src/routes/nfcAdminRoutes');
app.use('/api/admin/nfc', nfcAdminRoutes);

// Profile routes
const profileRoutes = require('./src/routes/profileRoutes');
app.use('/api/profile', profileRoutes);

// Public NFC routes
app.get('/nfc/:pensationId', handleNFCScan);
app.get('/nfc/api/:pensationId', getPensationInfo);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'World Talents Backend - Enhanced with Phone Validation',
    features: ['NFC Support', 'Phone Validation', 'Country Selection', 'Duplicate Prevention']
  });
});

// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to World Talents API - Enhanced Version',
    version: '1.0.0-enhanced',
    features: [
      '✅ NFC Device Support (flexible format validation)',
      '✅ Phone Number Validation (17 countries supported)', 
      '✅ Duplicate Email/Phone Prevention',
      '✅ Country Selection with Validation',
      '✅ In-memory testing storage'
    ],
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        countries: 'GET /api/auth/countries',
        validatePhone: 'POST /api/auth/validate-phone'
      },
      nfc: {
        scan: 'GET /nfc/:pensationId',
        info: 'GET /nfc/api/:pensationId'
      },
      util: {
        health: 'GET /health'
      }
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
  logger.info(`🚀 World Talents Backend (Enhanced) running on port ${PORT}`);
  console.log('');
  console.log('🌟 NUEVAS FUNCIONALIDADES IMPLEMENTADAS:');
  console.log('   ✅ Validación de teléfonos duplicados');
  console.log('   ✅ Selector de país con 17 países soportados');
  console.log('   ✅ Formato y validación según país');
  console.log('   ✅ Prevención de duplicados (email + teléfono)');
  console.log('   ✅ API completa para validaciones');
  console.log('');
  console.log('📱 ENDPOINTS DISPONIBLES:');
  console.log(`   🌍 Países: http://localhost:${PORT}/api/auth/countries`);
  console.log(`   📞 Validar teléfono: POST http://localhost:${PORT}/api/auth/validate-phone`);
  console.log(`   👤 Registrar usuario: POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   🧪 NFC Test: http://localhost:${PORT}/nfc/api/V1-2913488DCC7E`);
  console.log('');
});

module.exports = app;
