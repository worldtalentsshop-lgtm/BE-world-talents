#!/usr/bin/env node

/**
 * 🧪 TEST INTEGRAL: Sistema de Notificaciones de Dispositivos NFC
 * 
 * Este script prueba todo el flujo de notificaciones cuando se deshabilitan/habilitan dispositivos:
 * 
 * 1. ✅ Crear dispositivo con usuario asignado
 * 2. ✅ Deshabilitar dispositivo → debe enviar notificación
 * 3. ✅ Verificar que API no muestre perfil de usuario
 * 4. ✅ Habilitar dispositivo → debe enviar notificación
 * 5. ✅ Verificar que dashboard muestre estado correcto
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const ADMIN_TOKEN = 'YOUR_ADMIN_JWT_TOKEN'; // Necesitas obtener un token de admin
const USER_TOKEN = 'YOUR_USER_JWT_TOKEN';   // Necesitas obtener un token de usuario

// Configuración de colores para output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {}
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message,
      status: error.response?.status
    };
  }
}

async function runNotificationTests() {
  log('🚀 INICIANDO TESTS DE SISTEMA DE NOTIFICACIONES NFC', 'blue');
  log('=' * 70, 'blue');

  const TEST_DEVICE_ID = 'TEST-NOTIFICATION-001';
  let passedTests = 0;
  let totalTests = 0;

  // ===== TEST 1: Verificar estado inicial =====
  totalTests++;
  log('\n📋 TEST 1: Verificar estado del dispositivo de prueba', 'cyan');
  
  const deviceCheck = await makeRequest('GET', `/nfc/api/${TEST_DEVICE_ID}`);
  
  if (deviceCheck.success) {
    log(`✅ Dispositivo encontrado: ${deviceCheck.data.data.status}`, 'green');
    passedTests++;
  } else {
    log(`❌ Dispositivo no encontrado - crear primero`, 'red');
  }

  // ===== TEST 2: Simular deshabilitación de dispositivo =====
  if (ADMIN_TOKEN !== 'YOUR_ADMIN_JWT_TOKEN') {
    totalTests++;
    log('\n📋 TEST 2: Deshabilitar dispositivo (como admin)', 'cyan');
    
    const disableResult = await makeRequest('PUT', `/api/admin/nfc/devices/1/status`, {
      status: 'disabled',
      notes: 'Test de notificación automática'
    }, ADMIN_TOKEN);

    if (disableResult.success) {
      log(`✅ Dispositivo deshabilitado correctamente`, 'green');
      passedTests++;
    } else {
      log(`❌ Error al deshabilitar: ${disableResult.error}`, 'red');
    }
  } else {
    log('\n⚠️  Saltando tests de admin - configurar ADMIN_TOKEN', 'yellow');
  }

  // ===== TEST 3: Verificar que dispositivo deshabilitado no muestre perfil =====
  totalTests++;
  log('\n📋 TEST 3: Verificar que dispositivo deshabilitado no exponga datos', 'cyan');
  
  const disabledCheck = await makeRequest('GET', `/nfc/api/${TEST_DEVICE_ID}`);
  
  if (disabledCheck.success && disabledCheck.data.data.status === 'disabled' && !disabledCheck.data.data.user) {
    log(`✅ Dispositivo deshabilitado NO expone datos de usuario`, 'green');
    passedTests++;
  } else {
    log(`❌ Dispositivo deshabilitado AÚN expone datos (SECURITY ISSUE)`, 'red');
  }

  // ===== TEST 4: Verificar dashboard del usuario =====
  if (USER_TOKEN !== 'YOUR_USER_JWT_TOKEN') {
    totalTests++;
    log('\n📋 TEST 4: Verificar dashboard del usuario afectado', 'cyan');
    
    const dashboardResult = await makeRequest('GET', '/api/dashboard/device-status', null, USER_TOKEN);

    if (dashboardResult.success && dashboardResult.data.data.deviceStatus.isDisabled) {
      log(`✅ Dashboard detecta dispositivo deshabilitado`, 'green');
      passedTests++;
    } else {
      log(`❌ Dashboard no detecta dispositivo deshabilitado`, 'red');
    }

    // ===== TEST 5: Verificar notificaciones del usuario =====
    totalTests++;
    log('\n📋 TEST 5: Verificar notificaciones de dispositivo', 'cyan');
    
    const notificationsResult = await makeRequest('GET', '/api/notifications', null, USER_TOKEN);

    if (notificationsResult.success) {
      const deviceNotifications = notificationsResult.data.data.notifications.filter(
        n => n.type === 'device_disabled'
      );
      
      if (deviceNotifications.length > 0) {
        log(`✅ Notificación de dispositivo deshabilitado encontrada`, 'green');
        log(`   📄 Título: ${deviceNotifications[0].title}`, 'cyan');
        passedTests++;
      } else {
        log(`❌ No se encontró notificación de dispositivo deshabilitado`, 'red');
      }
    } else {
      log(`❌ Error obteniendo notificaciones: ${notificationsResult.error}`, 'red');
    }
  } else {
    log('\n⚠️  Saltando tests de usuario - configurar USER_TOKEN', 'yellow');
  }

  // ===== TEST 6: Re-habilitar dispositivo =====
  if (ADMIN_TOKEN !== 'YOUR_ADMIN_JWT_TOKEN') {
    totalTests++;
    log('\n📋 TEST 6: Re-habilitar dispositivo', 'cyan');
    
    const enableResult = await makeRequest('PUT', `/api/admin/nfc/devices/1/status`, {
      status: 'available', // Se convertirá automáticamente a 'active' si tiene usuario
      notes: 'Test de re-habilitación'
    }, ADMIN_TOKEN);

    if (enableResult.success) {
      log(`✅ Dispositivo re-habilitado correctamente`, 'green');
      passedTests++;
    } else {
      log(`❌ Error al re-habilitar: ${enableResult.error}`, 'red');
    }
  }

  // ===== RESUMEN FINAL =====
  log('\n📊 RESUMEN DE TESTS DE NOTIFICACIONES', 'blue');
  log('=' * 50, 'blue');
  log(`✅ Tests pasados: ${passedTests}/${totalTests}`, passedTests === totalTests ? 'green' : 'red');
  
  if (passedTests === totalTests) {
    log('🎉 SISTEMA DE NOTIFICACIONES FUNCIONA CORRECTAMENTE!', 'green');
  } else {
    log('⚠️  Algunos tests fallaron - revisar implementación', 'yellow');
  }

  log('\n📋 TESTS MANUALES ADICIONALES:', 'yellow');
  log('1. 🎨 Frontend: Verificar DeviceStatusAlert en dashboard', 'yellow');
  log('2. 🔔 Frontend: Verificar DeviceStatusIndicator en header', 'yellow');
  log('3. 📱 NFC: Escanear dispositivo deshabilitado', 'yellow');
  log('4. 👨‍💼 Admin: Usar panel de admin para deshabilitar/habilitar', 'yellow');
  log('5. 🔄 Real-time: Verificar que indicadores se actualicen automáticamente', 'yellow');

  log('\n💡 INSTRUCCIONES PARA CONFIGURAR TOKENS:', 'cyan');
  log('1. Login como admin y copiar JWT token', 'cyan');
  log('2. Login como usuario normal y copiar JWT token', 'cyan');
  log('3. Reemplazar YOUR_ADMIN_JWT_TOKEN y YOUR_USER_JWT_TOKEN en este script', 'cyan');
  log('4. Ejecutar: node test-notification-system.js', 'cyan');
}

// Ejecutar tests
runNotificationTests().catch(console.error);
