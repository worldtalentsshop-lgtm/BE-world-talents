const { NfcDevice, User, Profile, BatchTemplate, sequelize } = require('../models');
const { Sequelize } = require('sequelize');
const nfcHashService = require('../services/nfcHashService');
const { requireAdmin, requireSuperAdmin, getDeviceAccessFilter, requireDeviceAccess } = require('../middleware/permissions');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const DeviceNotificationService = require('../services/deviceNotificationService');
const config = require('../config/config'); // Para acceder a FRONTEND_URL

// Helper para construir la URL del frontend para analytics
const buildFrontendDeviceUrl = (deviceId) => {
  const frontendUrl = process.env.FRONTEND_URL || 
                     (config.cors && config.cors.origin && config.cors.origin[0]) || 
                     'http://localhost:3000';
  const cleanUrl = frontendUrl.replace(/\/$/, '');
  return `${cleanUrl}/nfc/${deviceId}`;
};

// Generate NFC devices batch
exports.generateDeviceBatch = [requireAdmin, async (req, res, next) => {
  try {
    const { 
      count = 1, 
      deviceType = 'professional', 
      prefix = 'PEN',
      batchId,
      templateId,
      notes 
    } = req.body;

    // Validation
    if (count < 1 || count > 100) {
      return res.status(400).json({
        success: false,
        error: 'Count must be between 1 and 100'
      });
    }

    // Validate template if provided
    if (templateId) {
      const template = await BatchTemplate.findByPk(templateId);
      if (!template) {
        return res.status(400).json({
          success: false,
          error: 'Template not found'
        });
      }
      if (!template.isActive) {
        return res.status(400).json({
          success: false,
          error: 'Template is not active'
        });
      }
    }

    // Generate device data
    const deviceData = nfcHashService.generateBatch(count, prefix, deviceType, batchId);
    
    // Prepare for database insertion
    const devicesToCreate = deviceData.map(device => ({
      ...device,
      createdBy: req.user.id,
      templateId: templateId || null,
      notes: notes || `Generated batch of ${count} devices`,
      status: 'available'
    }));

    // Insert into database
    const createdDevices = await NfcDevice.bulkCreate(devicesToCreate);
    
    // Update template usage count if template was used
    if (templateId) {
      await BatchTemplate.increment('usageCount', {
        where: { id: templateId }
      });
    }
    
    // Generate batch statistics
    const batchStats = nfcHashService.generateBatchStats(deviceData);

    logger.info(`Admin ${req.user.id} generated ${count} NFC devices`);

    res.status(201).json({
      success: true,
      data: {
        devices: createdDevices,
        stats: batchStats,
        message: `Successfully generated ${count} NFC devices`
      }
    });
  } catch (error) {
    logger.error('Generate device batch error:', error);
    next(error);
  }
}];

// Get all NFC devices with pagination and filters
exports.getAllDevices = [requireAdmin, async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      deviceType,
      batchId,
      search,
      userId
    } = req.query;

    const offset = (page - 1) * limit;
    
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getDeviceAccessFilter(req.user);
    const where = { ...accessFilter };

    // Apply additional filters
    if (status) where.status = status;
    if (deviceType) where.deviceType = deviceType;
    if (batchId) where.batchId = batchId;
    if (userId) where.userId = userId;
    
    if (search) {
      where[Op.or] = [
        { deviceId: { [Op.like]: `%${search}%` } },
        { notes: { [Op.like]: `%${search}%` } },
        { batchId: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await NfcDevice.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          required: false,
          include: [{
            model: Profile,
            as: 'profile',
            attributes: ['title', 'company']
          }]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName'],
          required: true
        },
        {
          model: BatchTemplate,
          as: 'template',
          attributes: ['id', 'name', 'isActive'],
          required: false
        }
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
      distinct: true
    });

    res.json({
      success: true,
      data: {
        devices: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        },
        // 🆕 Indicar el nivel de acceso del usuario
        accessLevel: req.user.role,
        isFilteredView: req.user.role === 'admin' // Admin regular ve vista filtrada
      }
    });
  } catch (error) {
    logger.error('Get all devices error:', error);
    next(error);
  }
}];
// Get device by ID
exports.getDeviceById = [requireAdmin, requireDeviceAccess, async (req, res, next) => {
  try {
    // El dispositivo ya está disponible en req.device gracias al middleware requireDeviceAccess
    const device = await NfcDevice.findByPk(req.device.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          required: false,
          include: [{
            model: Profile,
            as: 'profile'
          }]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'firstName', 'lastName']
        }
      ]
    });

    res.json({
      success: true,
      data: device
    });
  } catch (error) {
    logger.error('Get device by ID error:', error);
    next(error);
  }
}];

// Update device status
exports.updateDeviceStatus = [requireAdmin, requireDeviceAccess, async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const device = req.device; // Disponible gracias al middleware

    const oldStatus = device.status;
    let finalStatus = status;
    
    // LÓGICA INTELIGENTE: Si se está habilitando un dispositivo, determinar el estado correcto
    if (status === 'available' || status === 'enabled') {
      // Si el dispositivo tiene usuario asignado, debe ser 'active', sino 'available'
      finalStatus = device.userId ? 'active' : 'available';
    }

    const updateData = { status: finalStatus };
    if (notes) updateData.notes = notes;

    await device.update(updateData);

    // 🔔 ENVIAR NOTIFICACIONES cuando cambia el estado
    try {
      if (oldStatus !== 'disabled' && finalStatus === 'disabled') {
        // Dispositivo fue DESHABILITADO
        await DeviceNotificationService.notifyDeviceDisabled(
          device.deviceId,
          req.user.id,
          notes || 'Dispositivo deshabilitado por administrador'
        );
      } else if (oldStatus === 'disabled' && finalStatus !== 'disabled') {
        // Dispositivo fue HABILITADO
        await DeviceNotificationService.notifyDeviceEnabled(
          device.deviceId,
          req.user.id
        );
      }
    } catch (notificationError) {
      logger.error('Error sending device status notification:', notificationError);
      // No fallar la operación principal por error en notificación
    }

    logger.info(`Admin ${req.user.id} updated device ${device.id} status from ${oldStatus} to ${finalStatus}`);

    res.json({
      success: true,
      data: device,
      message: `Device status updated to ${finalStatus}`
    });
  } catch (error) {
    logger.error('Update device status error:', error);
    next(error);
  }
}];

// Get dashboard statistics
exports.getDashboardStats = [requireAdmin, async (req, res, next) => {
  try {
    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getDeviceAccessFilter(req.user);
    
    // Get total devices (filtrados según acceso)
    const totalDevices = await NfcDevice.count({ where: accessFilter });
    
    // Get active devices (assigned to users and being used)
    const activeDevices = await NfcDevice.count({
      where: { ...accessFilter, status: 'active' }
    });
    
    // Get available devices (not assigned)
    const availableDevices = await NfcDevice.count({
      where: { ...accessFilter, status: 'available' }
    });
    
    // Get total usage count from all devices (filtrados)
    const totalUsage = await NfcDevice.sum('usageCount', { where: accessFilter }) || 0;

    // Get counts by status for detailed breakdown (filtrados)
    const statusCounts = await NfcDevice.findAll({
      attributes: ['status', [Sequelize.fn('COUNT', 'id'), 'count']],
      where: accessFilter,
      group: ['status']
    });

    // Get counts by device type (filtrados)
    const typeCounts = await NfcDevice.findAll({
      attributes: ['deviceType', [Sequelize.fn('COUNT', 'id'), 'count']],
      where: accessFilter,
      group: ['deviceType']
    });

    // Get recent activity (last 30 days) (filtrados)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentActivity = await NfcDevice.count({
      where: {
        ...accessFilter,
        lastUsedAt: {
          [Op.gte]: thirtyDaysAgo
        }
      }
    });

    // Get batch statistics (filtrados)
    const batchCounts = await NfcDevice.findAll({
      attributes: ['batchId', [Sequelize.fn('COUNT', 'id'), 'count']],
      where: accessFilter,
      group: ['batchId'],
      order: [[Sequelize.fn('MAX', Sequelize.col('created_at')), 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      data: {
        // Main dashboard counts
        totalDevices,
        activeDevices, 
        availableDevices,
        totalUsage,
        // Detailed breakdowns
        statusCounts: statusCounts.reduce((acc, item) => {
          acc[item.status] = parseInt(item.dataValues.count);
          return acc;
        }, {}),
        typeCounts: typeCounts.reduce((acc, item) => {
          acc[item.deviceType] = parseInt(item.dataValues.count);
          return acc;
        }, {}),
        recentActivity,
        recentBatches: batchCounts,
        // 🆕 Información sobre el nivel de acceso
        accessLevel: req.user.role,
        isFilteredView: req.user.role === 'admin',
        viewScope: req.user.role === 'super_admin' ? 'All devices' : 'Your devices only'
      }
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    next(error);
  }
}];

// Bulk operations
exports.bulkUpdateDevices = [requireAdmin, async (req, res, next) => {
  try {
    const { deviceIds, action, value } = req.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Device IDs array is required'
      });
    }

    // 🔒 APLICAR FILTRO SEGÚN ROL DEL USUARIO
    const accessFilter = getDeviceAccessFilter(req.user);
    const whereClause = { 
      id: { [Op.in]: deviceIds },
      ...accessFilter
    };

    let updatedCount = 0;
    
    switch (action) {
      case 'updateStatus':
        [updatedCount] = await NfcDevice.update({ status: value }, {
          where: whereClause
        });
        break;
        
      case 'disable':
        // Obtener dispositivos antes de deshabilitar para notificar (solo accesibles)
        const devicesToDisable = await NfcDevice.findAll({
          where: whereClause,
          attributes: ['id', 'deviceId', 'userId', 'status']
        });

        [updatedCount] = await NfcDevice.update({ status: 'disabled' }, {
          where: whereClause
        });

        // 🔔 Enviar notificaciones de deshabilitación
        for (const device of devicesToDisable) {
          if (device.status !== 'disabled' && device.userId) {
            try {
              await DeviceNotificationService.notifyDeviceDisabled(
                device.deviceId,
                req.user.id,
                'Dispositivo deshabilitado mediante operación masiva'
              );
            } catch (notificationError) {
              logger.error(`Error notifying device disabled: ${device.deviceId}`, notificationError);
            }
          }
        }
        break;
        
      case 'enable':
        // LÓGICA INTELIGENTE: al habilitar, determinar el estado correcto (solo accesibles)
        const devicesToEnable = await NfcDevice.findAll({
          where: whereClause,
          attributes: ['id', 'deviceId', 'userId', 'status']
        });
        
        // Actualizar cada dispositivo con el estado apropiado
        for (const device of devicesToEnable) {
          const wasDisabled = device.status === 'disabled';
          const newStatus = device.userId ? 'active' : 'available';
          
          await NfcDevice.update(
            { status: newStatus }, 
            { where: { id: device.id } }
          );
          updatedCount++;

          // 🔔 Enviar notificación si estaba deshabilitado y tiene usuario
          if (wasDisabled && device.userId) {
            try {
              await DeviceNotificationService.notifyDeviceEnabled(
                device.deviceId,
                req.user.id
              );
            } catch (notificationError) {
              logger.error(`Error notifying device enabled: ${device.deviceId}`, notificationError);
            }
          }
        }
        break;
        
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid action'
        });
    }

    logger.info(`Admin ${req.user.id} bulk updated ${updatedCount} devices with action: ${action}`);

    res.json({
      success: true,
      data: {
        updatedCount,
        requestedCount: deviceIds.length,
        message: `Successfully updated ${updatedCount} of ${deviceIds.length} devices`,
        // 🆕 Informar si algunos dispositivos no fueron accesibles
        accessInfo: updatedCount < deviceIds.length ? 
          'Some devices were not accessible with your current permissions' : 
          'All requested devices were updated'
      }
    });
  } catch (error) {
    logger.error('Bulk update devices error:', error);
    next(error);
  }
}];

module.exports = exports;
module.exports = exports;
// ===== FUNCIONES EXCLUSIVAS DE SUPER ADMIN =====

// DELETE device - SOLO SUPER ADMIN
exports.deleteDevice = [requireSuperAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;

    const device = await NfcDevice.findByPk(id);
    if (!device) {
      return res.status(404).json({
        success: false,
        error: 'Device not found'
      });
    }

    // No permitir eliminar dispositivos activos
    if (device.status === 'active') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete active device. Disable it first.'
      });
    }

    await device.destroy();

    logger.warn(`Super Admin ${req.user.id} deleted NFC device ${id}`);

    res.json({
      success: true,
      message: 'Device deleted successfully'
    });
  } catch (error) {
    logger.error('Delete device error:', error);
    next(error);
  }
}];

// Get system configuration - SOLO SUPER ADMIN
exports.getSystemConfig = [requireSuperAdmin, async (req, res, next) => {
  try {
    const config = {
      nfcPrivateKey: process.env.NFC_PRIVATE_KEY ? '***CONFIGURED***' : 'NOT_SET',
      databaseStatus: 'connected',
      totalDevicesLimit: 10000,
      batchSizeLimit: 100,
      environment: process.env.NODE_ENV || 'development',
      systemLogs: {
        level: process.env.LOG_LEVEL || 'info',
        retention: '30 days'
      },
      security: {
        jwtExpiration: process.env.JWT_EXPIRES_IN || '7d',
        rateLimiting: true,
        corsOrigin: process.env.FRONTEND_URL || 'http://localhost:3000'
      },
      database: {
        host: process.env.DB_HOST,
        name: process.env.DB_NAME,
        connectionPool: 'active'
      }
    };

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    logger.error('Get system config error:', error);
    next(error);
  }
}];

// Get all users - SOLO SUPER ADMIN
exports.getAllUsers = [requireSuperAdmin, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      include: [{ 
        model: Profile, 
        as: 'profile',
        attributes: ['title', 'company', 'pensationId']
      }],
      attributes: { exclude: ['password', 'verificationToken', 'resetPasswordToken'] },
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    next(error);
  }
}];

// Change user role - SOLO SUPER ADMIN
exports.changeUserRole = [requireSuperAdmin, async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin', 'super_admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be: user, admin, or super_admin'
      });
    }

    // No permitir que un super admin se quite sus propios permisos
    if (parseInt(userId) === req.user.id && role !== 'super_admin') {
      return res.status(400).json({
        success: false,
        error: 'Cannot downgrade your own super admin role'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const oldRole = user.role;
    await user.update({ role });

    logger.warn(`Super Admin ${req.user.id} changed user ${userId} role from ${oldRole} to ${role}`);

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        message: `User role changed from ${oldRole} to ${role}`
      }
    });
  } catch (error) {
    logger.error('Change user role error:', error);
    next(error);
  }
}];

// Export detailed analytics - SOLO SUPER ADMIN
exports.exportDetailedAnalytics = [requireSuperAdmin, async (req, res, next) => {
  try {
    const { format = 'json' } = req.query;

    // Datos detallados que solo super admin puede ver
    const detailedStats = await NfcDevice.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
          required: false,
          include: [{
            model: Profile,
            as: 'profile',
            attributes: ['company', 'title', 'industry']
          }]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'email', 'firstName', 'lastName']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    if (format === 'csv') {
      // Generar CSV
      const csvData = detailedStats.map(device => ({
        deviceId: device.deviceId,
        deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA COLUMNA URL
        status: device.status,
        deviceType: device.deviceType,
        userEmail: device.user?.email || 'N/A',
        userName: device.user ? `${device.user.firstName} ${device.user.lastName}` : 'N/A',
        userCompany: device.user?.profile?.company || 'N/A',
        usageCount: device.usageCount,
        lastUsed: device.lastUsedAt || 'Never',
        createdAt: device.createdAt,
        createdBy: device.creator.email
      }));

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=nfc-detailed-analytics.csv');
      
      // Crear CSV simple
      const headers = Object.keys(csvData[0]).join(',');
      const rows = csvData.map(row => Object.values(row).join(',')).join('\n');
      const csvContent = headers + '\n' + rows;
      
      return res.send(csvContent);
    }

    res.json({
      success: true,
      data: {
        devices: detailedStats,
        totalDevices: detailedStats.length,
        exportedAt: new Date().toISOString(),
        exportedBy: req.user.email
      }
    });
  } catch (error) {
    logger.error('Export analytics error:', error);
    next(error);
  }
}];

// Get system logs - SOLO SUPER ADMIN
exports.getSystemLogs = [requireSuperAdmin, async (req, res, next) => {
  try {
    // Simulando logs del sistema (en producción esto vendría de archivos de log reales)
    const logs = [
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'System health check completed',
        module: 'health'
      },
      {
        timestamp: new Date(Date.now() - 300000).toISOString(),
        level: 'warn',
        message: `Super Admin ${req.user.id} accessed system configuration`,
        module: 'admin'
      },
      {
        timestamp: new Date(Date.now() - 600000).toISOString(),
        level: 'info',
        message: 'NFC device batch generated successfully',
        module: 'nfc'
      }
    ];

    res.json({
      success: true,
      data: {
        logs,
        message: 'System logs (last 100 entries)',
        viewedBy: req.user.email
      }
    });
  } catch (error) {
    logger.error('Get system logs error:', error);
    next(error);
  }
}];

// Update device template
exports.updateDeviceTemplate = [requireAdmin, async (req, res, next) => {
  try {
    const { deviceId } = req.params;
    const { templateId } = req.body;

    // Validate template exists
    if (templateId) {
      const template = await BatchTemplate.findByPk(templateId);
      if (!template) {
        return res.status(404).json({
          success: false,
          error: 'Template not found'
        });
      }

      if (!template.isActive) {
        return res.status(400).json({
          success: false,
          error: 'Cannot assign inactive template'
        });
      }
    }

    // 🔒 VERIFICAR ACCESO AL DISPOSITIVO
    const accessFilter = getDeviceAccessFilter(req.user);
    const device = await NfcDevice.findOne({
      where: { 
        deviceId,
        ...accessFilter  // Solo dispositivos accesibles
      },
      include: [{
        model: BatchTemplate,
        as: 'template'
      }]
    });

    if (!device) {
      return res.status(404).json({
        success: false,
        error: 'Device not found or access denied'
      });
    }

    const oldTemplateId = device.templateId;
    await device.update({ templateId: templateId || null });

    // Reload device with new template data
    await device.reload({
      include: [{
        model: BatchTemplate,
        as: 'template'
      }]
    });

    // Update usage counts
    if (oldTemplateId) {
      await BatchTemplate.decrement('usageCount', { where: { id: oldTemplateId } });
    }
    if (templateId) {
      await BatchTemplate.increment('usageCount', { where: { id: templateId } });
    }

    logger.info(`Device ${deviceId} template updated by admin ${req.user.id}`, {
      deviceId,
      oldTemplateId,
      newTemplateId: templateId,
      adminId: req.user.id
    });

    res.json({
      success: true,
      data: device,
      message: `Device template ${templateId ? 'updated' : 'removed'} successfully`
    });
  } catch (error) {
    logger.error('Update device template error:', error);
    next(error);
  }
}];

module.exports = exports;