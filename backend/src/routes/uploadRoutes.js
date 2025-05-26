const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Serve profile pictures
router.get('/profile-pictures/:filename', (req, res) => {
  const { filename } = req.params;
  const filepath = path.join(__dirname, '../../uploads/profile-pictures', filename);

  // Check if file exists
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({
      success: false,
      error: 'Image not found'
    });
  }

  // Remove problematic headers first
  res.removeHeader('Cross-Origin-Resource-Policy');
  res.removeHeader('Content-Security-Policy');
  
  // Set proper headers for CORS and caching
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year
  res.setHeader('Content-Type', 'image/jpeg');

  // Send file
  res.sendFile(filepath, (err) => {
    if (err) {
      console.error('Error serving image:', err);
      res.status(500).json({
        success: false,
        error: 'Error serving image'
      });
    }
  });
});

module.exports = router;
