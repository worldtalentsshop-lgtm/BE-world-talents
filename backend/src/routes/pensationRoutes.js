const express = require('express');
const router = express.Router();
const pensationController = require('../controllers/pensationController');
const authMiddleware = require('../middleware/auth');

// Public route for Pensation verification
router.get('/verify/:pensationId', 
  pensationController.verifyPensationId
);

// Protected routes
router.use(authMiddleware.protect);

// Record interaction
router.post('/interaction', 
  pensationController.recordInteraction
);

// Get user's interactions
router.get('/interactions', 
  pensationController.getUserInteractions
);

// Get interaction by ID
router.get('/interactions/:id', 
  pensationController.getInteractionById
);

// Get interaction statistics
router.get('/stats', 
  pensationController.getInteractionStats
);

// Link Pensation to profile
router.post('/link', 
  pensationController.linkPensation
);

module.exports = router;
