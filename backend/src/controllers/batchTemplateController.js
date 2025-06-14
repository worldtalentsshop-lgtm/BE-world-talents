const { BatchTemplate, User, NfcDevice, sequelize } = require('../models');
const { requireAdmin, requireSuperAdmin, getDeviceAccessFilter } = require('../middleware/permissions');
const { Op } = require('sequelize');
const config = require('../config/config'); // Para acceder a FRONTEND_URL

// Helper para construir la URL del frontend para analytics
const buildFrontendDeviceUrl = (deviceId) => {
  const frontendUrl = process.env.FRONTEND_URL || 
                     (config.cors && config.cors.origin && config.cors.origin[0]) || 
                     'http://localhost:3000';
  const cleanUrl = frontendUrl.replace(/\/$/, '');
  return `${cleanUrl}/nfc/${deviceId}`;
};

// Simple logger fallback
const logger = {
  info: (msg) => console.log('[INFO]', msg),
  error: (msg, err) => console.error('[ERROR]', msg, err)
};

// 🔒 Helper function for template access filtering
const getTemplateAccessFilter = (user) => {
  if (!user) return { id: -1 }; // Sin acceso
  
  if (user.role === 'super_admin') {
    return {}; // Sin filtros - acceso total
  }
  
  if (user.role === 'admin') {
    return { createdBy: user.id }; // Solo sus templates
  }
  
  return { id: -1 }; // Sin acceso para otros roles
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
    
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getTemplateAccessFilter(req.user);
    const where = { ...accessFilter };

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
        },
        // 🆕 Indicar el nivel de acceso del usuario
        accessLevel: req.user.role,
        isFilteredView: req.user.role === 'admin' // Admin regular ve vista filtrada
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
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getTemplateAccessFilter(req.user);
    
    const template = await BatchTemplate.findOne({
      where: { 
        id: req.params.id,
        ...accessFilter
      },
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
      ]
    });
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        error: 'Template not found or access denied' 
      });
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
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getTemplateAccessFilter(req.user);
    
    const template = await BatchTemplate.findOne({
      where: { 
        id: req.params.id,
        ...accessFilter
      }
    });
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        error: 'Template not found or access denied' 
      });
    }
    
    // Agregar información del último modificador
    const updateData = {
      ...req.body,
      lastModifiedBy: req.user.id
    };
    
    await template.update(updateData);
    
    logger.info(`Admin ${req.user.id} updated template ${template.id}: ${template.name}`);
    
    res.json({ success: true, data: template });
  } catch (error) {
    logger.error('Update template error:', error);
    next(error);
  }
};

// Delete template - simplified
const deleteTemplateSimple = async (req, res, next) => {
  // Check super admin permissions for deletion
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      error: 'Super admin access required for template deletion'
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

    logger.warn(`Super Admin ${req.user.id} deleted template ${template.id}: ${template.name}`);
    
    await template.destroy();
    res.json({ success: true, message: 'Template deleted successfully' });
  } catch (error) {
    logger.error('Delete template error:', error);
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
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getTemplateAccessFilter(req.user);
    
    const stats = await BatchTemplate.findAll({
      where: accessFilter,
      attributes: ['id', 'name', 'usageCount', 'isDefault', 'isActive'],
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['firstName', 'lastName']
        }
      ],
      order: [['usageCount', 'DESC']]
    });
    
    res.json({ 
      success: true, 
      data: {
        stats,
        accessLevel: req.user.role,
        viewScope: req.user.role === 'super_admin' ? 'All templates' : 'Your templates only'
      }
    });
  } catch (error) {
    logger.error('Get template stats error:', error);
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

// ===== 📊 CSV EXPORT FUNCTIONS =====

// Export templates to CSV
const exportTemplatesToCSV = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getTemplateAccessFilter(req.user);
    
    const templates = await BatchTemplate.findAll({
      where: accessFilter,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'lastModifier',
          attributes: ['firstName', 'lastName', 'email'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Generate CSV data
    const csvData = templates.map(template => ({
      id: template.id,
      name: template.name,
      description: template.description || '',
      isActive: template.isActive ? 'Yes' : 'No',
      isDefault: template.isDefault ? 'Yes' : 'No',
      usageCount: template.usageCount,
      embeddedWebUrl: template.embeddedWebUrl || '',
      webTitle: template.webTitle || '',
      bannerImageUrl: template.bannerImageUrl || '',
      createdBy: template.creator ? `${template.creator.firstName} ${template.creator.lastName}` : '',
      creatorEmail: template.creator?.email || '',
      lastModifiedBy: template.lastModifier ? `${template.lastModifier.firstName} ${template.lastModifier.lastName}` : '',
      createdAt: template.createdAt.toISOString().split('T')[0],
      updatedAt: template.updatedAt.toISOString().split('T')[0]
    }));

    // Set CSV headers
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=templates-export-${new Date().toISOString().split('T')[0]}.csv`);
    
    // Generate CSV content
    if (csvData.length === 0) {
      return res.send('id,name,description,isActive,isDefault,usageCount,embeddedWebUrl,webTitle,bannerImageUrl,createdBy,creatorEmail,lastModifiedBy,createdAt,updatedAt\n');
    }

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value
      ).join(',')
    ).join('\n');
    
    const csvContent = headers + '\n' + rows;
    
    logger.info(`Admin ${req.user.id} exported ${csvData.length} templates to CSV`);
    
    res.send(csvContent);
  } catch (error) {
    logger.error('Export templates CSV error:', error);
    next(error);
  }
};

// Export devices to CSV 
const exportDevicesToCSV = async (req, res, next) => {
  // Check admin permissions
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  try {
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO (reusing from devices)
    const accessFilter = getDeviceAccessFilter(req.user);
    
    const devices = await NfcDevice.findAll({
      where: accessFilter,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email'],
          required: false
        },
        {
          model: User,
          as: 'creator',
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: BatchTemplate,
          as: 'template',
          attributes: ['name'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Generate CSV data
    const csvData = devices.map(device => ({
      id: device.id,
      deviceId: device.deviceId,
      deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA COLUMNA URL
      deviceType: device.deviceType,
      status: device.status,
      assignedUser: device.user ? `${device.user.firstName} ${device.user.lastName}` : '',
      userEmail: device.user?.email || '',
      templateName: device.template?.name || '',
      batchId: device.batchId || '',
      usageCount: device.usageCount,
      assignedAt: device.assignedAt ? device.assignedAt.toISOString().split('T')[0] : '',
      activatedAt: device.activatedAt ? device.activatedAt.toISOString().split('T')[0] : '',
      lastUsedAt: device.lastUsedAt ? device.lastUsedAt.toISOString().split('T')[0] : '',
      createdBy: device.creator ? `${device.creator.firstName} ${device.creator.lastName}` : '',
      creatorEmail: device.creator?.email || '',
      createdAt: device.createdAt.toISOString().split('T')[0],
      notes: device.notes || ''
    }));

    // Set CSV headers
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=devices-export-${new Date().toISOString().split('T')[0]}.csv`);
    
    // Generate CSV content
    if (csvData.length === 0) {
      return res.send('id,deviceId,deviceUrl,deviceType,status,assignedUser,userEmail,templateName,batchId,usageCount,assignedAt,activatedAt,lastUsedAt,createdBy,creatorEmail,createdAt,notes\n');
    }

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value
      ).join(',')
    ).join('\n');
    
    const csvContent = headers + '\n' + rows;
    
    logger.info(`Admin ${req.user.id} exported ${csvData.length} devices to CSV`);
    
    res.send(csvContent);
  } catch (error) {
    logger.error('Export devices CSV error:', error);
    next(error);
  }
};

// Export users to CSV (SOLO SUPER ADMIN)
const exportUsersToCSV = async (req, res, next) => {
  // Check SUPER ADMIN permissions
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      error: 'Super admin access required'
    });
  }

  try {
    const users = await User.findAll({
      include: [
        {
          model: require('../models').Profile,
          as: 'profile',
          attributes: ['title', 'company', 'industry', 'pensationId'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Generate CSV data
    const csvData = users.map(user => ({
      id: user.id,
      externalId: user.externalId || '',
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber || '',
      country: user.country || '',
      countryName: user.countryName || '',
      role: user.role,
      isActive: user.isActive ? 'Yes' : 'No',
      isVerified: user.isVerified ? 'Yes' : 'No',
      title: user.profile?.title || '',
      company: user.profile?.company || '',
      industry: user.profile?.industry || '',
      pensationId: user.profile?.pensationId || '',
      lastLogin: user.lastLogin ? user.lastLogin.toISOString().split('T')[0] : '',
      createdAt: user.createdAt.toISOString().split('T')[0],
      updatedAt: user.updatedAt.toISOString().split('T')[0]
    }));

    // Set CSV headers
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=users-export-${new Date().toISOString().split('T')[0]}.csv`);
    
    // Generate CSV content
    if (csvData.length === 0) {
      return res.send('id,externalId,email,firstName,lastName,phoneNumber,country,countryName,role,isActive,isVerified,title,company,industry,pensationId,lastLogin,createdAt,updatedAt\n');
    }

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value
      ).join(',')
    ).join('\n');
    
    const csvContent = headers + '\n' + rows;
    
    logger.warn(`Super Admin ${req.user.id} exported ${csvData.length} users to CSV`);
    
    res.send(csvContent);
  } catch (error) {
    logger.error('Export users CSV error:', error);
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
  getTemplateForDevice,
  
  // 📊 CSV Export handlers
  exportTemplatesToCSV,
  exportDevicesToCSV,
  exportUsersToCSV
};