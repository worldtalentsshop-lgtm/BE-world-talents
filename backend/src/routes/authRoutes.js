const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validationMiddleware = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');

// Public routes
router.post('/register', 
  validationMiddleware.validateRegister, 
  authController.register
);

router.post('/login', 
  validationMiddleware.validateLogin, 
  authController.login
);

router.post('/refresh-token', 
  authController.refreshToken
);

router.post('/forgot-password', 
  validationMiddleware.validateForgotPassword, 
  authController.forgotPassword
);

router.post('/reset-password/:token', 
  validationMiddleware.validateResetPassword, 
  authController.resetPassword
);

router.get('/verify-email/:token', 
  authController.verifyEmail
);

// Get supported countries
router.get('/countries', 
  authController.getCountries
);

// Validate phone number
router.post('/validate-phone', 
  validationMiddleware.validatePhone, 
  authController.validatePhone
);

// ===== 🔐 OAUTH SOCIAL LOGIN ROUTES =====

// Google OAuth
router.get('/google', authController.googleAuth);
router.get('/google/callback', authController.googleCallback);

// Facebook OAuth
router.post('/facebook', authController.facebookAuth);

// Instagram OAuth
router.get('/instagram', authController.instagramAuth);
router.get('/instagram/callback', authController.instagramCallback);

// Protected routes
router.post('/logout', 
  authMiddleware.protect, 
  authController.logout
);

router.put('/change-password', 
  authMiddleware.protect, 
  validationMiddleware.validateChangePassword, 
  authController.changePassword
);

router.get('/me', 
  authMiddleware.protect, 
  authController.getMe
);

module.exports = router;
