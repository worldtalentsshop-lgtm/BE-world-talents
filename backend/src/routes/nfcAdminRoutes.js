const express = require('express');
const router = express.Router();
const nfcAdminController = require('../controllers/nfcAdminController');
const { protect } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(protect);

// ===== ADMIN + SUPER_ADMIN ROUTES =====
// Generate new NFC devices batch
router.post('/devices/generate', nfcAdminController.generateDeviceBatch);

// Get all devices with filters and pagination
router.get('/devices', nfcAdminController.getAllDevices);

// Get device by ID
router.get('/devices/:id', nfcAdminController.getDeviceById);

// Update device status
router.patch('/devices/:id/status', nfcAdminController.updateDeviceStatus);

// Update device template
router.patch('/devices/:deviceId/template', nfcAdminController.updateDeviceTemplate);

// Bulk operations on devices
router.patch('/devices/bulk', nfcAdminController.bulkUpdateDevices);

// Get dashboard statistics
router.get('/dashboard/stats', nfcAdminController.getDashboardStats);

// 📊 Export devices to CSV (admin can download their devices)
router.get('/devices/export/csv', require('../controllers/batchTemplateController').exportDevicesToCSV);

// ===== SUPER_ADMIN ONLY ROUTES =====
// Delete device permanently
router.delete('/devices/:id', nfcAdminController.deleteDevice);

// System configuration
router.get('/system/config', nfcAdminController.getSystemConfig);

// System logs
router.get('/system/logs', nfcAdminController.getSystemLogs);

// User management
router.get('/users', nfcAdminController.getAllUsers);
router.patch('/users/:userId/role', nfcAdminController.changeUserRole);

// Advanced analytics export
router.get('/analytics/export', nfcAdminController.exportDetailedAnalytics);

module.exports = router;