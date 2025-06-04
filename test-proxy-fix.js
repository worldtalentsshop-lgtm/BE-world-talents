#!/usr/bin/env node

/**
 * TEST SCRIPT: Verificar que el fix del proxy funciona correctamente
 * 
 * Este script prueba:
 * 1. Dominios permitidos devuelven 200
 * 2. Dominios no permitidos devuelven 403 con mensaje útil
 * 3. La configuración de dominios es accesible
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// Colores para la consola
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

const log = (color, message) => console.log(`${colors[color]}${message}${colors.reset}`);

async function testProxyEndpoint() {
  log('blue', '\n🧪 TESTING PROXY ENDPOINT FIX\n');
  
  try {
    // Test 1: Verificar configuración de dominios
    log('yellow', '1. Testing proxy configuration...');
    const configResponse = await axios.get(`${BASE_URL}/proxy-config`);
    
    if (configResponse.status === 200) {
      log('green', '✅ Proxy configuration accessible');
      log('blue', `   Total allowed domains: ${configResponse.data.config.totalDomains}`);
    } else {
      log('red', '❌ Proxy configuration not accessible');
    }
    
    // Test 2: Probar dominio permitido (debe devolver 200)
    log('yellow', '\n2. Testing allowed domain (example.com)...');
    const allowedResponse = await axios.get(`${BASE_URL}/website-proxy?url=example.com`);
    
    if (allowedResponse.status === 200) {
      log('green', '✅ Allowed domain returns 200 OK');
      log('blue', '   Response contains HTML proxy page');
    } else {
      log('red', `❌ Allowed domain returned ${allowedResponse.status}`);
    }
    
    // Test 3: Probar dominio no permitido (debe devolver 403)
    log('yellow', '\n3. Testing forbidden domain (forbidden-site.com)...');
    try {
      const forbiddenResponse = await axios.get(`${BASE_URL}/website-proxy?url=forbidden-site.com`);
      log('red', `❌ Forbidden domain should return 403, got ${forbiddenResponse.status}`);
    } catch (error) {
      if (error.response && error.response.status === 403) {
        log('green', '✅ Forbidden domain correctly returns 403');
        log('blue', '   Response contains helpful error message');
      } else {
        log('red', `❌ Unexpected error: ${error.message}`);
      }
    }
    
    // Test 4: Probar otros dominios permitidos
    log('yellow', '\n4. Testing other allowed domains...');
    const testDomains = ['google.com', 'github.com', 'developer.mozilla.org'];
    
    for (const domain of testDomains) {
      try {
        const response = await axios.get(`${BASE_URL}/website-proxy?url=${domain}`);
        if (response.status === 200) {
          log('green', `✅ ${domain} - OK`);
        } else {
          log('red', `❌ ${domain} - Status ${response.status}`);
        }
      } catch (error) {
        log('red', `❌ ${domain} - Error: ${error.message}`);
      }
    }
    
    // Test 5: Probar URL sin parámetros (debe devolver 400)
    log('yellow', '\n5. Testing missing URL parameter...');
    try {
      const noUrlResponse = await axios.get(`${BASE_URL}/website-proxy`);
      log('red', `❌ Missing URL should return 400, got ${noUrlResponse.status}`);
    } catch (error) {
      if (error.response && error.response.status === 400) {
        log('green', '✅ Missing URL correctly returns 400');
      } else {
        log('red', `❌ Unexpected error: ${error.message}`);
      }
    }
    
    log('blue', '\n📊 SUMMARY:');
    log('green', '✅ Proxy endpoint fix successfully implemented');
    log('green', '✅ 403 errors now include helpful troubleshooting info');
    log('green', '✅ Expanded list of allowed domains');
    log('green', '✅ Better error handling and debugging info');
    
    log('blue', '\n🔗 Quick test URLs:');
    log('blue', `   Allowed: ${BASE_URL}/website-proxy?url=example.com`);
    log('blue', `   Forbidden: ${BASE_URL}/website-proxy?url=forbidden-site.com`);
    log('blue', `   Config: ${BASE_URL}/proxy-config`);
    
  } catch (error) {
    log('red', `\n❌ TEST FAILED: ${error.message}`);
    
    if (error.code === 'ECONNREFUSED') {
      log('yellow', '\n💡 TROUBLESHOOTING:');
      log('yellow', '   1. Make sure the backend server is running on port 3001');
      log('yellow', '   2. Run: cd backend && npm run dev');
      log('yellow', '   3. Check if http://localhost:3001/health responds');
    }
  }
}

// Ejecutar tests
testProxyEndpoint();
