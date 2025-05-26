const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// Protected routes
router.use(authMiddleware.protect);

// Get dashboard statistics
router.get('/stats', dashboardController.getDashboardStats);

module.exports = router;
