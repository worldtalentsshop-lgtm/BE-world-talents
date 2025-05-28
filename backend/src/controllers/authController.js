const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, Profile } = require('../models');
const config = require('../config/config');
const logger = require('../utils/simple-logger'); // Usando logger simple temporal
const emailService = require('../services/emailService');
const PhoneService = require('../services/phoneService');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
};

// Register new user
exports.register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, phoneNumber, country, countryName } = req.body;

    // Check if user already exists by email
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      return res.status(400).json({
        success: false,
        error: 'A user already exists with this email address',
        field: 'email'
      });
    }

    // Validate and normalize phone number if provided
    let normalizedPhone = null;
    if (phoneNumber && phoneNumber.trim() !== '') {
      try {
        normalizedPhone = PhoneService.normalizePhoneNumber(phoneNumber, country);
        
        // Check if phone number already exists
        const existingUserByPhone = await User.findByPhoneNumber(normalizedPhone);
        if (existingUserByPhone) {
          return res.status(400).json({
            success: false,
            error: 'A user already exists with this phone number',
            field: 'phoneNumber'
          });
        }
      } catch (phoneError) {
        return res.status(400).json({
          success: false,
          error: phoneError.message,
          field: 'phoneNumber'
        });
      }
    }

    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phoneNumber: normalizedPhone,
      country: country ? country.toUpperCase() : null,
      countryName,
      verificationToken
    });

    // Create empty profile
    await Profile.create({
      userId: user.id
    });

    // Send verification email
    // await emailService.sendVerificationEmail(user.email, verificationToken);

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    logger.error('Registration error:', error);
    
    // Handle Sequelize unique constraint errors
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors[0].path;
      let message = 'This information is already registered';
      
      if (field === 'email') {
        message = 'A user already exists with this email address';
      } else if (field === 'phone_number') {
        message = 'A user already exists with this phone number';
      }
      
      return res.status(400).json({
        success: false,
        error: message,
        field: field === 'phone_number' ? 'phoneNumber' : field
      });
    }
    
    next(error);
  }
};

// Login user
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and include profile
    const user = await User.findOne({ 
      where: { email },
      include: [{ model: Profile, as: 'profile' }]
    });

    if (!user || !(await user.validatePassword(password))) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    next(error);
  }
};

// Refresh token
exports.refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Find user
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    // Generate new token
    const newToken = generateToken(user.id);

    res.json({
      success: true,
      data: {
        token: newToken
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
    next(error);
  }
};

// Forgot password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No user found with this email'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour

    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordExpires
    });

    // Send reset email
    await emailService.sendPasswordResetEmail(user.email, resetToken);

    res.json({
      success: true,
      message: 'Password reset email sent'
    });
  } catch (error) {
    logger.error('Forgot password error:', error);
    next(error);
  }
};

// Reset password
exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: new Date() }
      }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }

    // Update password and clear reset fields
    await user.update({
      password,
      resetPasswordToken: null,
      resetPasswordExpires: null
    });

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    logger.error('Reset password error:', error);
    next(error);
  }
};

// Verify email
exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      where: { verificationToken: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid verification token'
      });
    }

    await user.update({
      isVerified: true,
      verificationToken: null
    });

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    logger.error('Email verification error:', error);
    next(error);
  }
};

// Logout (mainly for token invalidation if implementing blacklist)
exports.logout = async (req, res, next) => {
  try {
    // In a production app, you might want to blacklist the token here
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    
    if (!(await user.validatePassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    await user.update({ password: newPassword });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error:', error);
    next(error);
  }
};

// Get current user
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Profile, as: 'profile' }]
    });

    res.json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

// Get list of supported countries
exports.getCountries = async (req, res, next) => {
  try {
    const countries = PhoneService.getAllCountries();
    
    res.json({
      success: true,
      data: countries
    });
  } catch (error) {
    logger.error('Get countries error:', error);
    next(error);
  }
};

// Validate phone number format
exports.validatePhone = async (req, res, next) => {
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
    
    res.json({
      success: true,
      data: {
        isValid: true,
        formattedNumber: validation.formattedNumber,
        displayNumber: PhoneService.formatPhoneNumber(phoneNumber, country)
      }
    });
  } catch (error) {
    logger.error('Phone validation error:', error);
    next(error);
  }
};
