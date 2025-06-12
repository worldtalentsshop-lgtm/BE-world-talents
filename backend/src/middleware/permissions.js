/**
 * Sistema de permisos escalable para Admin vs Super Admin
 * 
 * - Super Admin: Acceso total a todos los dispositivos y funciones del sistema
 * - Admin: Acceso limitado solo a dispositivos creados por ellos mismos
 * - User: Sin acceso a panel administrativo
 */

// Middleware para requerir admin o super_admin
const requireAdmin = (req, res, next) => {
  if (!req.user || !['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }
  next();
};

// Middleware para requerir SOLO super_admin
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      error: 'Super admin access required'
    });
  }
  next();
};

// Verificar si es super admin
const isSuperAdmin = (user) => {
  return user && user.role === 'super_admin';
};

// Verificar si es admin (incluye super_admin)
const isAdmin = (user) => {
  return user && ['admin', 'super_admin'].includes(user.role);
};

// Verificar si es admin regular (no super_admin)
const isRegularAdmin = (user) => {
  return user && user.role === 'admin';
};

/**
 * Generar filtros de dispositivos según el rol del usuario
 * - Super Admin: Sin filtros (ve todo)
 * - Admin regular: Solo dispositivos creados por él
 */
const getDeviceAccessFilter = (user) => {
  if (!user) return { id: -1 }; // Sin acceso
  
  if (isSuperAdmin(user)) {
    return {}; // Sin filtros - acceso total
  }
  
  if (isRegularAdmin(user)) {
    return { createdBy: user.id }; // Solo sus dispositivos
  }
  
  return { id: -1 }; // Sin acceso para otros roles
};

/**
 * Verificar si un usuario puede acceder a un dispositivo específico
 */
const canAccessDevice = (user, device) => {
  if (!user || !device) return false;
  
  if (isSuperAdmin(user)) return true; // Super admin ve todo
  
  if (isRegularAdmin(user)) {
    return device.createdBy === user.id; // Admin solo ve sus dispositivos
  }
  
  return false; // Otros roles sin acceso
};

/**
 * Middleware para verificar acceso a dispositivo específico
 */
const requireDeviceAccess = async (req, res, next) => {
  try {
    const { NfcDevice } = require('../models');
    const { id } = req.params;
    
    const device = await NfcDevice.findByPk(id);
    if (!device) {
      return res.status(404).json({
        success: false,
        error: 'Device not found'
      });
    }
    
    if (!canAccessDevice(req.user, device)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied to this device'
      });
    }
    
    req.device = device; // Attach device to request
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireAdmin,
  requireSuperAdmin,
  requireDeviceAccess,
  isSuperAdmin,
  isAdmin,
  isRegularAdmin,
  canAccessDevice,
  getDeviceAccessFilter
};