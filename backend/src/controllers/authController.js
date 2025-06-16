const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const axios = require('axios');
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
      verificationToken,
      theme: 'dark' // 🌙 Dark mode por defecto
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

// ===== 🔐 OAUTH SOCIAL LOGIN FUNCTIONS =====

// Helper function to find or create user from OAuth data
const findOrCreateOAuthUser = async (provider, oauthData) => {
  const { email, firstName, lastName, profilePicture, providerId } = oauthData;
  
  try {
    // First, try to find user by email
    let user = await User.findOne({ 
      where: { email },
      include: [{ model: Profile, as: 'profile' }]
    });
    
    if (user) {
      // User exists, update last login and profile picture if not set
      await user.update({ 
        lastLogin: new Date()
      });
      
      // Update profile picture if not set and we have one from OAuth
      if (profilePicture && user.profile && !user.profile.profilePicture) {
        await user.profile.update({
          profilePicture: profilePicture
        });
        logger.info(`✅ Updated profile picture from ${provider} for user: ${email}`);
      }
      
      // Reload user with updated profile
      user = await User.findByPk(user.id, {
        include: [{ model: Profile, as: 'profile' }]
      });
      
      logger.info(`Existing user logged in via ${provider}: ${email}`);
      return user;
    }
    
    // User doesn't exist, create new one
    user = await User.create({
      email,
      firstName,
      lastName,
      isVerified: true, // OAuth users are pre-verified
      password: crypto.randomBytes(32).toString('hex'), // Random password since they use OAuth
      lastLogin: new Date(),
      theme: 'dark' // 🌙 Dark mode por defecto
    });
    
    // Create profile with OAuth profile picture
    await Profile.create({
      userId: user.id,
      profilePicture: profilePicture || null
    });
    
    // Reload user with profile
    user = await User.findByPk(user.id, {
      include: [{ model: Profile, as: 'profile' }]
    });
    
    logger.info(`✅ New user created via ${provider} with profile picture: ${email}`);
    return user;
    
  } catch (error) {
    logger.error(`Error finding/creating OAuth user for ${provider}:`, error);
    throw error;
  }
};

// 🌟 Google OAuth Login
exports.googleAuth = async (req, res, next) => {
  // Verificar que las variables críticas estén presentes
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    logger.error('❌ Google OAuth credentials not found in environment variables');
    return res.status(500).json({
      success: false,
      error: 'OAuth configuration error'
    });
  }
  
  try {
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${process.env.GOOGLE_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(process.env.GOOGLE_REDIRECT_URI)}` +
      `&scope=${encodeURIComponent('openid email profile')}` +
      `&response_type=code` +
      `&access_type=offline` +
      `&prompt=consent`;
    
    logger.info('✅ Redirecting to Google OAuth');
    res.redirect(googleAuthUrl);
  } catch (error) {
    logger.error('Google auth error:', error);
    next(error);
  }
};

// Google OAuth Callback
exports.googleCallback = async (req, res, next) => {
  try {
    const { code } = req.query;
    
    if (!code) {
      return res.send(`
        <script>
          window.opener.postMessage({
            type: 'GOOGLE_AUTH_ERROR',
            error: 'Authorization code not received'
          }, '${process.env.FRONTEND_URL}');
          window.close();
        </script>
      `);
    }
    
    // Verificar variables de entorno antes de usar
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_REDIRECT_URI) {
      logger.error('❌ Missing Google OAuth configuration');
      return res.send(`
        <script>
          window.opener.postMessage({
            type: 'GOOGLE_AUTH_ERROR',
            error: 'OAuth configuration error'
          }, '${process.env.FRONTEND_URL}');
          window.close();
        </script>
      `);
    }
    
    // Exchange code for access token
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: process.env.GOOGLE_REDIRECT_URI
    });
    
    // Get user info from Google
    const userResponse = await axios.get(`https://www.googleapis.com/oauth2/v2/userinfo`, {
      headers: {
        Authorization: `Bearer ${tokenResponse.data.access_token}`
      }
    });
    
    const googleUser = userResponse.data;
    
    // Find or create user
    const user = await findOrCreateOAuthUser('google', {
      email: googleUser.email,
      firstName: googleUser.given_name,
      lastName: googleUser.family_name,
      profilePicture: googleUser.picture,
      providerId: googleUser.id
    });
    
    // Generate JWT token
    const token = generateToken(user.id);
    
    // Send success message to frontend
    res.send(`
      <script>
        window.opener.postMessage({
          type: 'GOOGLE_AUTH_SUCCESS',
          token: '${token}',
          user: ${JSON.stringify(user.toJSON())}
        }, '${process.env.FRONTEND_URL}');
        window.close();
      </script>
    `);
    
  } catch (error) {
    logger.error('Google callback error:', error);
    res.send(`
      <script>
        window.opener.postMessage({
          type: 'GOOGLE_AUTH_ERROR',
          error: 'Google authentication failed'
        }, '${process.env.FRONTEND_URL}');
        window.close();
      </script>
    `);
  }
};

// 📘 Facebook OAuth Login
exports.facebookAuth = async (req, res, next) => {
  try {
    const { accessToken, userInfo } = req.body;
    
    if (!accessToken || !userInfo) {
      return res.status(400).json({
        success: false,
        error: 'Access token and user info are required'
      });
    }
    
    // Verify the access token with Facebook
    const verifyResponse = await axios.get(
      `https://graph.facebook.com/me?access_token=${accessToken}&fields=id,name,email,first_name,last_name,picture`
    );
    
    const facebookUser = verifyResponse.data;
    
    // Verify that the user info matches
    if (facebookUser.id !== userInfo.id) {
      return res.status(400).json({
        success: false,
        error: 'Invalid access token'
      });
    }
    
    // Find or create user
    const user = await findOrCreateOAuthUser('facebook', {
      email: facebookUser.email,
      firstName: facebookUser.first_name,
      lastName: facebookUser.last_name,
      profilePicture: facebookUser.picture?.data?.url,
      providerId: facebookUser.id
    });
    
    // Generate JWT token
    const token = generateToken(user.id);
    
    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        token
      }
    });
    
  } catch (error) {
    logger.error('Facebook auth error:', error);
    if (error.response?.status === 400) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Facebook access token'
      });
    }
    next(error);
  }
};

// 📸 Instagram OAuth Login
exports.instagramAuth = async (req, res, next) => {
  try {
    const instagramAuthUrl = `https://api.instagram.com/oauth/authorize?` +
      `client_id=${process.env.INSTAGRAM_CLIENT_ID || 'your-instagram-client-id'}` +
      `&redirect_uri=${encodeURIComponent(process.env.INSTAGRAM_REDIRECT_URI || 'http://localhost:3001/api/auth/instagram/callback')}` +
      `&scope=user_profile,user_media` +
      `&response_type=code`;
    
    res.redirect(instagramAuthUrl);
  } catch (error) {
    logger.error('Instagram auth error:', error);
    next(error);
  }
};

// Instagram OAuth Callback
exports.instagramCallback = async (req, res, next) => {
  try {
    const { code } = req.query;
    
    if (!code) {
      return res.send(`
        <script>
          window.opener.postMessage({
            type: 'INSTAGRAM_AUTH_ERROR',
            error: 'Authorization code not received'
          }, '${process.env.FRONTEND_URL || 'http://localhost:3000'}');
          window.close();
        </script>
      `);
    }
    
    // Exchange code for access token
    const tokenResponse = await axios.post('https://api.instagram.com/oauth/access_token', {
      client_id: process.env.INSTAGRAM_CLIENT_ID || 'your-instagram-client-id',
      client_secret: process.env.INSTAGRAM_CLIENT_SECRET || 'your-instagram-client-secret',
      grant_type: 'authorization_code',
      redirect_uri: process.env.INSTAGRAM_REDIRECT_URI || 'http://localhost:3001/api/auth/instagram/callback',
      code
    });
    
    const { access_token, user_id } = tokenResponse.data;
    
    // Get user info from Instagram
    const userResponse = await axios.get(
      `https://graph.instagram.com/me?fields=id,username&access_token=${access_token}`
    );
    
    const instagramUser = userResponse.data;
    
    // Instagram Basic Display API doesn't provide email, so we'll use username
    // In a real app, you might want to ask for email separately
    const email = `${instagramUser.username}@instagram.worldtalents.com`; // Temporary email
    
    // Find or create user
    const user = await findOrCreateOAuthUser('instagram', {
      email,
      firstName: instagramUser.username,
      lastName: '',
      profilePicture: null, // Instagram Basic Display API doesn't provide profile picture directly
      providerId: instagramUser.id
    });
    
    // Generate JWT token
    const token = generateToken(user.id);
    
    // Send success message to frontend
    res.send(`
      <script>
        window.opener.postMessage({
          type: 'INSTAGRAM_AUTH_SUCCESS',
          token: '${token}',
          user: ${JSON.stringify(user.toJSON())}
        }, '${process.env.FRONTEND_URL || 'http://localhost:3000'}');
        window.close();
      </script>
    `);
    
  } catch (error) {
    logger.error('Instagram callback error:', error);
    res.send(`
      <script>
        window.opener.postMessage({
          type: 'INSTAGRAM_AUTH_ERROR',
          error: 'Instagram authentication failed'
        }, '${process.env.FRONTEND_URL || 'http://localhost:3000'}');
        window.close();
      </script>
    `);
  }
};
