const express = require('express');
const router = express.Router();
const nfcController = require('../controllers/nfcController');

// Public NFC scan route - handles the redirect from NFC tap
// Format: https://worldtalents.com/nfc/PEN-2024-ABC123
router.get('/:pensationId', nfcController.handleNFCScan);

// API endpoint to get pensation device info
router.get('/api/:pensationId', nfcController.getPensationInfo);

module.exports = router;