// ==========================================
// 🔧 CAMBIOS ESPECÍFICOS PARA batchTemplateController.js  
// ==========================================

/*
PASO 1: Agregar después de las importaciones (cerca de la línea 5):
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
PASO 2: En la función exportDevicesToCSV (línea ~517), modificar el objeto csvData:

BUSCAR ESTA LÍNEA:
        deviceId: device.deviceId,

AGREGAR DESPUÉS DE ESA LÍNEA:
        deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 URL directa al dispositivo

RESULTADO FINAL del objeto csvData:
*/

const csvData = devices.map(device => ({
  id: device.id,
  deviceId: device.deviceId,
  deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA LÍNEA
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

// ==========================================
// ✅ CON ESTOS CAMBIOS:
// ==========================================
// - Los admins y super admins verán una columna "deviceUrl" en sus exports
// - Cada fila tendrá un link directo como: https://tu-netlify.app/nfc/PEN123
// - Podrán hacer click directamente para ver el dispositivo
// - Funciona tanto para la exportación general como para analytics detalladas