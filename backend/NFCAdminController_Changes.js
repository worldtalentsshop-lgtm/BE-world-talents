// ==========================================
// 🔧 CAMBIOS ESPECÍFICOS PARA nfcAdminController.js
// ==========================================

/*
PASO 1: Agregar después de la línea 7 (después de las importaciones):
*/

const config = require('../config/config'); // Para acceder a FRONTEND_URL

// Helper para construir la URL del frontend para analytics
const buildFrontendDeviceUrl = (deviceId) => {
  const frontendUrl = process.env.FRONTEND_URL || 
                     (config.cors && config.cors.origin && config.cors.origin[0]) || 
                     'http://localhost:3000';
  const cleanUrl = frontendUrl.replace(/\/$/, '');
  return `${cleanUrl}/nfc/${deviceId}`;
};

/*
PASO 2: En la línea ~662, modificar el objeto csvData:

BUSCAR ESTA LÍNEA:
        deviceId: device.deviceId,

AGREGAR DESPUÉS DE ESA LÍNEA:
        deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 URL directa al dispositivo

RESULTADO FINAL del objeto csvData:
*/

const csvData = detailedStats.map(device => ({
  deviceId: device.deviceId,
  deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA LÍNEA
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

// ==========================================
// ✅ CON ESTOS CAMBIOS:
// ==========================================
// - Los super admins verán una columna "deviceUrl" en sus exports
// - Cada fila tendrá un link directo como: https://tu-netlify.app/nfc/PEN123
// - Podrán hacer click directamente para ver el dispositivo