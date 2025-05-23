const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const validationMiddleware = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware.protect);

// Get user's contacts
router.get('/', 
  validationMiddleware.validatePagination,
  contactController.getContacts
);

// Get pending contact requests
router.get('/pending', 
  contactController.getPendingRequests
);

// Send contact request
router.post('/request', 
  validationMiddleware.validateAddContact,
  contactController.sendContactRequest
);

// Accept contact request
router.post('/accept/:contactId', 
  contactController.acceptContactRequest
);

// Reject contact request
router.post('/reject/:contactId', 
  contactController.rejectContactRequest
);

// Remove contact
router.delete('/:contactId', 
  contactController.removeContact
);

// Block contact
router.post('/block/:contactId', 
  contactController.blockContact
);

// Update contact details
router.put('/:contactId', 
  contactController.updateContact
);

module.exports = router;
