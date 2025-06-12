const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const validationMiddleware = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware.protect);

// Get all users
router.get('/', 
  validationMiddleware.validatePagination,
  userController.getAllUsers
);

// Get user statistics
router.get('/:id/stats', 
  userController.getUserStats
);

// Get user by ID
router.get('/:id', 
  userController.getUserById
);

// Update user preferences (theme, settings)
router.patch('/preferences', 
  userController.updateUserPreferences
);

// Update user
router.put('/:id', 
  userController.updateUser
);

// Delete user (soft delete)
router.delete('/:id', 
  userController.deleteUser
);

module.exports = router;
