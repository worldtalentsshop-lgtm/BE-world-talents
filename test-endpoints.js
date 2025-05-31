#!/usr/bin/env node

/**
 * 🔧 TEST ENDPOINT: Verificar que las rutas estén funcionando
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testEndpoints() {
  console.log('🔧 TESTING Backend Endpoints');
  console.log('=' * 50);

  const endpoints = [
    '/health',
    '/api/dashboard/device-status',
    '/api/notifications',
    '/nfc/api/V1-2913488DCC7E'
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`\n📋 Testing: ${BASE_URL}${endpoint}`);
      
      const config = {
        method: 'GET',
        url: `${BASE_URL}${endpoint}`,
        timeout: 5000
      };

      // Para endpoints protegidos, no agregamos token para verificar que den 401
      const response = await axios(config);
      
      console.log(`✅ Status: ${response.status}`);
      if (endpoint === '/health') {
        console.log(`📄 Response: ${JSON.stringify(response.data, null, 2)}`);
      }
      
    } catch (error) {
      if (error.response) {
        console.log(`⚠️  Status: ${error.response.status} (${error.response.statusText})`);
        if (error.response.status === 401) {
          console.log(`✅ Endpoint protected correctly (401 Unauthorized)`);
        } else if (error.response.status === 404) {
          console.log(`❌ Endpoint NOT FOUND (404) - Route missing`);
        }
      } else if (error.code === 'ECONNREFUSED') {
        console.log(`❌ Backend server not running`);
        break;
      } else {
        console.log(`❌ Error: ${error.message}`);
      }
    }
  }

  console.log('\n💡 INSTRUCCIONES:');
  console.log('1. Si ves "Backend server not running" → Iniciar backend');
  console.log('2. Si ves "Route missing (404)" → Verificar rutas en enhanced-server.js');
  console.log('3. Si ves "401 Unauthorized" → Endpoint está protegido correctamente');
  console.log('4. Si ves "200 OK" → Endpoint público funciona');
  
  console.log('\n🚀 Para iniciar backend:');
  console.log('cd backend && node enhanced-server.js');
}

testEndpoints().catch(console.error);
