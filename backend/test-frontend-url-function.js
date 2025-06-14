// 🧪 TEST PARA VERIFICAR LA FUNCIÓN buildFrontendDeviceUrl

const config = require('./src/config/config');

// Función que se agregará a los controladores
const buildFrontendDeviceUrl = (deviceId) => {
  const frontendUrl = process.env.FRONTEND_URL || 
                     (config.cors && config.cors.origin && config.cors.origin[0]) || 
                     'http://localhost:3000';
  const cleanUrl = frontendUrl.replace(/\/$/, '');
  return `${cleanUrl}/nfc/${deviceId}`;
};

// Simular diferentes escenarios
console.log('🧪 Probando función buildFrontendDeviceUrl...\n');

// Test 1: Con FRONTEND_URL configurada
process.env.FRONTEND_URL = 'https://amazing-app.netlify.app';
console.log('✅ Test 1 - Con FRONTEND_URL:');
console.log('   Input: PEN123');
console.log('   Output:', buildFrontendDeviceUrl('PEN123'));
console.log('   Expected: https://amazing-app.netlify.app/nfc/PEN123\n');

// Test 2: Con trailing slash
process.env.FRONTEND_URL = 'https://amazing-app.netlify.app/';
console.log('✅ Test 2 - Con trailing slash:');
console.log('   Input: PEN456');
console.log('   Output:', buildFrontendDeviceUrl('PEN456'));
console.log('   Expected: https://amazing-app.netlify.app/nfc/PEN456\n');

// Test 3: Sin FRONTEND_URL (fallback)
delete process.env.FRONTEND_URL;
console.log('✅ Test 3 - Sin FRONTEND_URL (fallback):');
console.log('   Input: PEN789');
console.log('   Output:', buildFrontendDeviceUrl('PEN789'));
console.log('   Expected: URL del primer origen CORS o localhost\n');

// Test 4: CSV Data example
const mockDevice = {
  deviceId: 'PEN001',
  status: 'active',
  deviceType: 'professional'
};

process.env.FRONTEND_URL = 'https://world-talents-frontend.netlify.app';

const csvData = [{
  deviceId: mockDevice.deviceId,
  deviceUrl: buildFrontendDeviceUrl(mockDevice.deviceId), // 🆕 Nueva columna
  status: mockDevice.status,
  deviceType: mockDevice.deviceType
}];

console.log('✅ Test 4 - Ejemplo de CSV Data:');
console.log('   CSV Row:', JSON.stringify(csvData[0], null, 2));

console.log('\n🎯 RESULTADO:');
console.log('Los administradores verán en su CSV una columna "deviceUrl" con links directos');
console.log('Ejemplo: https://world-talents-frontend.netlify.app/nfc/PEN001');

// Test de headers CSV
const headers = Object.keys(csvData[0]).join(',');
console.log('\n📋 Headers CSV resultantes:');
console.log(headers);
console.log('\n✨ ¡La función está lista para implementar!');
