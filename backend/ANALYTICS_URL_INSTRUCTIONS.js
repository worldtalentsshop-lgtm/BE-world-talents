// 🔧 ACTUALIZACIÓN PARA AGREGAR URL DEL FRONTEND EN ANALYTICS

// 1. Agregar esta línea después de las importaciones existentes:
const config = require('../config/config'); // Para acceder a FRONTEND_URL

// 2. Agregar esta función helper después de las importaciones:
const buildFrontendDeviceUrl = (deviceId) => {
  const frontendUrl = process.env.FRONTEND_URL || 
                     (config.cors && config.cors.origin && config.cors.origin[0]) || 
                     'http://localhost:3000';
  // Remover trailing slash si existe
  const cleanUrl = frontendUrl.replace(/\/$/, '');
  return `${cleanUrl}/nfc/${deviceId}`;
};

// 3. Reemplazar la sección del CSV en exportDetailedAnalytics (línea ~662):
/*
CAMBIAR ESTA PARTE:
      const csvData = detailedStats.map(device => ({
        deviceId: device.deviceId,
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

POR ESTA:
      const csvData = detailedStats.map(device => ({
        deviceId: device.deviceId,
        deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA COLUMNA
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
*/

// ===================================
// PARA BATCHTEMPLATE CONTROLLER
// ===================================

// 1. En batchTemplateController.js, agregar la misma función helper
// 2. En la función exportDevicesToCSV, agregar deviceUrl en csvData

console.log('⚠️  INSTRUCCIONES PARA IMPLEMENTAR:');
console.log('1. Agregar la importación de config');
console.log('2. Agregar la función buildFrontendDeviceUrl');
console.log('3. Modificar las funciones de exportación CSV');
console.log('4. Probar la exportación con admin/super_admin');
