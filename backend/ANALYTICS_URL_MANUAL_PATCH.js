// 🔧 PATCH MANUAL PARA AGREGAR URL DE FRONTEND EN ANALYTICS

/* 
=== PASO 1: MODIFICAR nfcAdminController.js ===

1. Agregar después de las importaciones (línea 7):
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
2. En la función exportDetailedAnalytics (línea ~662), AGREGAR la línea deviceUrl:
*/

// CAMBIAR ESTO:
const csvData = detailedStats.map(device => ({
  deviceId: device.deviceId,
  status: device.status,
  deviceType: device.deviceType,
  // ... resto de campos
}));

// POR ESTO:
const csvData = detailedStats.map(device => ({
  deviceId: device.deviceId,
  deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA COLUMNA
  status: device.status,
  deviceType: device.deviceType,
  // ... resto de campos
}));

/* 
=== PASO 2: MODIFICAR batchTemplateController.js ===

1. Agregar después de las importaciones:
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
2. En la función exportDevicesToCSV (línea ~517), AGREGAR la línea deviceUrl:
*/

// CAMBIAR ESTO:
const csvData = devices.map(device => ({
  id: device.id,
  deviceId: device.deviceId,
  deviceType: device.deviceType,
  // ... resto de campos
}));

// POR ESTO:
const csvData = devices.map(device => ({
  id: device.id,
  deviceId: device.deviceId,
  deviceUrl: buildFrontendDeviceUrl(device.deviceId), // 🆕 NUEVA COLUMNA
  deviceType: device.deviceType,
  // ... resto de campos
}));

/*
=== RESULTADO ESPERADO ===

Después de hacer estos cambios, cuando los admin/super_admin exporten analytics:
- El CSV incluirá una columna "deviceUrl" 
- Cada fila tendrá un link directo como: https://tu-frontend.com/nfc/PEN123
- Los admins podrán hacer click directo en los links para ver los dispositivos

UBICACIONES EXACTAS DE LÍNEAS A MODIFICAR:
- nfcAdminController.js: ~línea 662 (dentro de exportDetailedAnalytics)
- batchTemplateController.js: ~línea 517 (dentro de exportDevicesToCSV)
*/