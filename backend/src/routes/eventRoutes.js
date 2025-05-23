const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const validationMiddleware = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', 
  authMiddleware.optionalAuth,
  validationMiddleware.validatePagination,
  eventController.getAllEvents
);

router.get('/:id', 
  authMiddleware.optionalAuth,
  eventController.getEventById
);

// Protected routes
router.use(authMiddleware.protect);

// Create event
router.post('/', 
  validationMiddleware.validateCreateEvent,
  eventController.createEvent
);

// Update event
router.put('/:id', 
  eventController.updateEvent
);

// Delete event (soft delete)
router.delete('/:id', 
  eventController.deleteEvent
);

// Event registration
router.post('/:id/register', 
  eventController.registerForEvent
);

router.delete('/:id/register', 
  eventController.unregisterFromEvent
);

// Event check-in (organizer only)
router.post('/:id/checkin', 
  eventController.checkInToEvent
);

// Get user's events
router.get('/user/events', 
  eventController.getUserEvents
);

module.exports = router;
