const express = require('express');
const router = express.Router();
const batchTemplateController = require('../controllers/batchTemplateController');
const { protect } = require('../middleware/auth');

// Admin routes for template management
router.post('/', protect, batchTemplateController.createTemplateSimple);
router.get('/', protect, batchTemplateController.getAllTemplatesSimple);
router.get('/stats', protect, batchTemplateController.getTemplateStatsSimple);
router.get('/:id', protect, batchTemplateController.getTemplateByIdSimple);
router.put('/:id', protect, batchTemplateController.updateTemplateSimple);
router.delete('/:id', protect, batchTemplateController.deleteTemplateSimple);

// Public route for device template data
router.get('/device/:deviceId', batchTemplateController.getTemplateForDevice);

module.exports = router;