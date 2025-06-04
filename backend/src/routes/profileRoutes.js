const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const validationMiddleware = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');
const { upload, processProfilePicture } = require('../middleware/upload');

// Public routes (optional authentication)
router.get('/search', 
  authMiddleware.optionalAuth,
  validationMiddleware.validateSearch,
  validationMiddleware.validatePagination,
  profileController.searchProfiles
);

// Get profile by user ID or external ID (public)
router.get('/:userId', 
  authMiddleware.optionalAuth,
  profileController.getProfile
);

// Protected routes
router.use(authMiddleware.protect);

// Update profile
router.put('/:userId', 
  validationMiddleware.validateUpdateProfile,
  profileController.updateProfile
);

// Skills management
router.post('/:userId/skills', 
  profileController.addSkill
);

router.delete('/:userId/skills/:skill', 
  profileController.removeSkill
);

// Interests management
router.post('/:userId/interests', 
  profileController.addInterest
);

// Update availability
router.put('/:userId/availability', 
  profileController.updateAvailability
);

// Upload profile picture
router.post('/:userId/picture', 
  upload.single('profilePicture'),
  processProfilePicture,
  profileController.uploadProfilePicture
);

module.exports = router;
