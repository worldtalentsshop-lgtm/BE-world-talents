const { BatchTemplate, User, NfcDevice, sequelize } = require('../models');
const { requireAdmin, requireSuperAdmin } = require('../middleware/permissions');
const { Op } = require('sequelize');

// Simple logger fallback
const logger = {
  info: (msg) => console.log('[INFO]', msg),
  error: (msg, err) => console.error('[ERROR]', msg, err)
};

// ===== SIMPLIFIED FUNCTIONS FOR EASY ROUTING =====

// Create new template - simplified
const createTemplateSimple = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    const {
      name,
      description,
      embeddedWebUrl,
      webTitle,
      webDescription,
      webPosition,
      bannerImageUrl,
      bannerText,
      bannerPosition,
      bannerHeight,
      colorPalette,
      customCSS,
      isDefault,
      metadata
    } = req.body;

    // Validate required fields
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Template name is required'
      });
    }

    // Check for duplicate names
    const existingTemplate = await BatchTemplate.findOne({
      where: { name: name.trim() }
    });

    if (existingTemplate) {
      return res.status(400).json({
        success: false,
        error: 'Template with this name already exists'
      });
    }

    const template = await BatchTemplate.create({
      name: name.trim(),
      description,
      embeddedWebUrl,
      webTitle,
      webDescription,
      webPosition: webPosition || 'bottom',
      bannerImageUrl,
      bannerText,
      bannerPosition: bannerPosition || 'header',
      bannerHeight: bannerHeight || 200,
      colorPalette,
      customCSS,
      isDefault: isDefault || false,
      createdBy: req.user.id,
      metadata: metadata || {}
    });

    logger.info(`Admin ${req.user.id} created template: ${template.name}`);

    res.status(201).json({
      success: true,
      data: template,
      message: 'Template created successfully'
    });
  } catch (error) {
    logger.error('Create template error:', error);
    next(error);
  }
};

// Get all templates - simplified
const getAllTemplatesSimple = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    const { 
      page = 1, 
      limit = 20, 
      search, 
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const { count, rows } = await BatchTemplate.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'lastModifier',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          required: false
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        templates: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get templates error:', error);
    next(error);
  }
};

// Get template by ID - simplified
const getTemplateByIdSimple = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    const template = await BatchTemplate.findByPk(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }
    res.json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
};

// Update template - simplified
const updateTemplateSimple = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    const template = await BatchTemplate.findByPk(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }
    await template.update(req.body);
    res.json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
};

// Delete template - simplified
const deleteTemplateSimple = async (req, res, next) => {
  // Check super admin permissions
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      error: 'Super admin access required'
    });
  }

  try {
    const template = await BatchTemplate.findByPk(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    // Check if template is in use by any devices
    const { NfcDevice } = require('../models');
    const devicesUsingTemplate = await NfcDevice.count({
      where: { templateId: template.id }
    });

    if (devicesUsingTemplate > 0) {
      return res.status(400).json({
        success: false,
        error: `Cannot delete template. It is currently being used by ${devicesUsingTemplate} device(s). Please reassign these devices to another template first.`,
        devicesCount: devicesUsingTemplate
      });
    }

    await template.destroy();
    res.json({ success: true, message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Get template stats - simplified
const getTemplateStatsSimple = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    const stats = await BatchTemplate.findAll({
      attributes: ['id', 'name', 'usageCount', 'isDefault', 'isActive'],
      order: [['usageCount', 'DESC']]
    });
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

// Public route for device template data
const getTemplateForDevice = async (req, res, next) => {
  try {
    const { deviceId } = req.params;
    const device = await NfcDevice.findOne({
      where: { deviceId },
      include: [{
        model: BatchTemplate,
        as: 'template',
        attributes: [
          'id', 'name', 'embeddedWebUrl', 'webTitle', 'webDescription', 'webPosition',
          'bannerImageUrl', 'bannerText', 'bannerPosition', 'bannerHeight',
          'colorPalette', 'customCSS'
        ]
      }]
    });

    if (!device) {
      return res.status(404).json({ success: false, error: 'Device not found' });
    }

    const templateData = device.template || {
      colorPalette: {
        primary: '#222222',
        secondary: '#4B4E6D',
        accent: '#84DCC6',
        neutral: '#95A3B3',
        background: '#FFFFFF',
        text: '#222222'
      }
    };

    res.json({
      success: true,
      data: { deviceId: device.deviceId, template: templateData }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  // Simplified handlers for easy routing
  createTemplateSimple,
  getAllTemplatesSimple,
  getTemplateByIdSimple,
  updateTemplateSimple,
  deleteTemplateSimple,
  getTemplateStatsSimple,
  
  // Public handlers
  getTemplateForDevice
};
