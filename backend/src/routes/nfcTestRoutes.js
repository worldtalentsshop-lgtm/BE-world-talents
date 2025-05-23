const express = require('express');
const router = express.Router();

// Simple test endpoint
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'NFC routes are working!',
    timestamp: new Date().toISOString()
  });
});

// Test device info endpoint
router.get('/test/:pensationId', (req, res) => {
  const { pensationId } = req.params;
  
  res.json({
    success: true,
    data: {
      pensationId,
      isLinked: false,
      message: 'Test endpoint - device available for linking'
    }
  });
});

module.exports = router;