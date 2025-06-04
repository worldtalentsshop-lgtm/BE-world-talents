const express = require('express');
const router = express.Router();

// Simple test endpoint
router.get('/website-proxy', (req, res) => {
  res.json({
    success: true,
    message: 'Proxy endpoint working',
    url: req.query.url || 'no url provided'
  });
});

module.exports = router;
