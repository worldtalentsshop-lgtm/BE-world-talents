/**
 * Sistema de permisos simple para Admin vs Super Admin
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

module.exports = {
  requireAdmin,
  requireSuperAdmin,
  isSuperAdmin,
  isAdmin
};