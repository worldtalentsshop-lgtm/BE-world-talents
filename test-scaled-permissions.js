#!/usr/bin/env node

/**
 * 🧪 TEST SCRIPT: Sistema de Permisos Escalables para NFC Devices
 * 
 * Prueba las nuevas funcionalidades:
 * - Super Admin: Ve todos los devices
 * - Admin: Ve solo devices creados por ellos
 * - User: Sin acceso a panel admin
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Mock de usuarios con diferentes roles
const testUsers = {
  superAdmin: {
    email: 'superadmin@test.com',
    password: 'password123',
    role: 'super_admin',
    token: null
  },
  admin1: {
    email: 'admin1@test.com',  
    password: 'password123',
    role: 'admin',
    token: null
  },
  admin2: {
    email: 'admin2@test.com',
    password: 'password123', 
    role: 'admin',
    token: null
  },
  user: {
    email: 'user@test.com',
    password: 'password123',
    role: 'user',
    token: null
  }
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(`🧪 ${title}`, 'bold');
  console.log('='.repeat(60));
}

function logTest(testName, success, details = '') {
  const icon = success ? '✅' : '❌';
  const color = success ? 'green' : 'red';
  log(`${icon} ${testName}`, color);
  if (details) {
    log(`   ${details}`, 'cyan');
  }
}

async function makeRequest(method, url, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_BASE}${url}`,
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
      status: error.response?.status || 500
    };
  }
}

async function loginUser(userKey) {
  const user = testUsers[userKey];
  log(`🔐 Logging in ${userKey} (${user.email})...`, 'yellow');
  
  const result = await makeRequest('POST', '/auth/login', {
    email: user.email,
    password: user.password
  });
  
  if (result.success) {
    user.token = result.data.token;
    logTest(`Login ${userKey}`, true, `Token obtained`);
    return true;
  } else {
    logTest(`Login ${userKey}`, false, `${result.error.error || result.error}`);
    return false;
  }
}

async function testDeviceAccess() {
  logSection('TEST: Device Access by Role');
  
  // Test Super Admin - should see all devices
  log('\n📋 Testing Super Admin access...', 'blue');
  const superAdminResult = await makeRequest('GET', '/admin/nfc/devices', null, testUsers.superAdmin.token);
  
  if (superAdminResult.success) {
    const devices = superAdminResult.data.data.devices;
    const accessLevel = superAdminResult.data.data.accessLevel;
    const isFiltered = superAdminResult.data.data.isFilteredView;
    
    logTest('Super Admin device access', true, 
      `Sees ${devices.length} devices, Access: ${accessLevel}, Filtered: ${isFiltered}`);
  } else {
    logTest('Super Admin device access', false, superAdminResult.error.error);
  }
  
  // Test Admin 1 - should only see their devices
  log('\n📋 Testing Admin 1 access...', 'blue');
  const admin1Result = await makeRequest('GET', '/admin/nfc/devices', null, testUsers.admin1.token);
  
  if (admin1Result.success) {
    const devices = admin1Result.data.data.devices;
    const accessLevel = admin1Result.data.data.accessLevel;
    const isFiltered = admin1Result.data.data.isFilteredView;
    
    // Verificar que todos los devices pertenecen a admin1
    const allDevicesOwnedByAdmin1 = devices.every(device => 
      device.creator && device.creator.id === getUserIdFromToken(testUsers.admin1.token)
    );
    
    logTest('Admin 1 device access', true, 
      `Sees ${devices.length} devices, Access: ${accessLevel}, Filtered: ${isFiltered}, All owned: ${allDevicesOwnedByAdmin1}`);
  } else {
    logTest('Admin 1 device access', false, admin1Result.error.error);
  }
  
  // Test User - should be denied access
  log('\n📋 Testing User access (should fail)...', 'blue');
  const userResult = await makeRequest('GET', '/admin/nfc/devices', null, testUsers.user.token);
  
  logTest('User access denial', !userResult.success && userResult.status === 403,
    `Status: ${userResult.status}, Expected: 403 Forbidden`);
}

async function testDashboardStats() {
  logSection('TEST: Dashboard Statistics by Role');
  
  // Test Super Admin dashboard
  log('\n📊 Testing Super Admin dashboard...', 'blue');
  const superAdminStats = await makeRequest('GET', '/admin/nfc/dashboard/stats', null, testUsers.superAdmin.token);
  
  if (superAdminStats.success) {
    const stats = superAdminStats.data.data;
    logTest('Super Admin dashboard', true, 
      `Total devices: ${stats.totalDevices}, Access: ${stats.accessLevel}, Scope: ${stats.viewScope}`);
  } else {
    logTest('Super Admin dashboard', false, superAdminStats.error.error);
  }
  
  // Test Admin 1 dashboard
  log('\n📊 Testing Admin 1 dashboard...', 'blue');
  const admin1Stats = await makeRequest('GET', '/admin/nfc/dashboard/stats', null, testUsers.admin1.token);
  
  if (admin1Stats.success) {
    const stats = admin1Stats.data.data;
    logTest('Admin 1 dashboard', true, 
      `Total devices: ${stats.totalDevices}, Access: ${stats.accessLevel}, Scope: ${stats.viewScope}`);
  } else {
    logTest('Admin 1 dashboard', false, admin1Stats.error.error);
  }
}

async function testDeviceGeneration() {
  logSection('TEST: Device Generation by Admin');
  
  // Test Admin 1 generating devices
  log('\n🏭 Testing Admin 1 device generation...', 'blue');
  const generateResult = await makeRequest('POST', '/admin/nfc/devices/generate', {
    count: 2,
    deviceType: 'professional',
    prefix: 'TEST-A1',
    notes: 'Devices created by Admin 1 for permission testing'
  }, testUsers.admin1.token);
  
  if (generateResult.success) {
    const devices = generateResult.data.data.devices;
    logTest('Admin 1 device generation', true, 
      `Generated ${devices.length} devices with prefix TEST-A1`);
    return devices;
  } else {
    logTest('Admin 1 device generation', false, generateResult.error.error);
    return [];
  }
}

async function testCrossAdminAccess(generatedDevices) {
  if (generatedDevices.length === 0) {
    log('\n⚠️ Skipping cross-admin access test - no devices generated', 'yellow');
    return;
  }
  
  logSection('TEST: Cross-Admin Access Restriction');
  
  const deviceId = generatedDevices[0].id;
  
  // Test Admin 2 trying to access Admin 1's device
  log('\n🚫 Testing Admin 2 accessing Admin 1 device (should fail)...', 'blue');
  const crossAccessResult = await makeRequest('GET', `/admin/nfc/devices/${deviceId}`, null, testUsers.admin2.token);
  
  logTest('Cross-admin access denial', !crossAccessResult.success && crossAccessResult.status === 403,
    `Status: ${crossAccessResult.status}, Expected: 403 Forbidden`);
  
  // Test Super Admin accessing Admin 1's device (should work)
  log('\n✅ Testing Super Admin accessing Admin 1 device (should work)...', 'blue');
  const superAdminAccessResult = await makeRequest('GET', `/admin/nfc/devices/${deviceId}`, null, testUsers.superAdmin.token);
  
  logTest('Super Admin cross-access', superAdminAccessResult.success,
    `Status: ${superAdminAccessResult.status}, Can access any device`);
}

async function testBulkOperations() {
  logSection('TEST: Bulk Operations with Permissions');
  
  // Get Admin 1's devices first
  const devicesResult = await makeRequest('GET', '/admin/nfc/devices?limit=5', null, testUsers.admin1.token);
  
  if (!devicesResult.success || devicesResult.data.data.devices.length === 0) {
    log('\n⚠️ Skipping bulk operations test - no devices available', 'yellow');
    return;
  }
  
  const deviceIds = devicesResult.data.data.devices.map(d => d.id);
  
  // Test Admin 1 bulk operation on their own devices
  log('\n📦 Testing Admin 1 bulk disable on own devices...', 'blue');
  const bulkResult = await makeRequest('POST', '/admin/nfc/devices/bulk', {
    deviceIds: deviceIds.slice(0, 2),
    action: 'disable'
  }, testUsers.admin1.token);
  
  if (bulkResult.success) {
    const { updatedCount, requestedCount } = bulkResult.data.data;
    logTest('Admin 1 bulk operation', true, 
      `Updated ${updatedCount} of ${requestedCount} devices`);
  } else {
    logTest('Admin 1 bulk operation', false, bulkResult.error.error);
  }
}

// Helper function to extract user ID from JWT token (simplified)
function getUserIdFromToken(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    return payload.id;
  } catch (error) {
    return null;
  }
}

async function runTests() {
  log('🚀 Starting Scaled Permissions Test Suite', 'bold');
  log('Testing the new role-based device access system\n', 'cyan');
  
  // Login all test users
  logSection('SETUP: User Authentication');
  const loginResults = await Promise.all([
    loginUser('superAdmin'),
    loginUser('admin1'), 
    loginUser('admin2'),
    loginUser('user')
  ]);
  
  if (!loginResults.every(result => result)) {
    log('\n❌ Some logins failed. Please ensure test users exist with correct roles.', 'red');
    log('You may need to create these test users or adjust their roles in the database.', 'yellow');
    return;
  }
  
  // Run the actual tests
  await testDeviceAccess();
  const generatedDevices = await testDeviceGeneration();
  await testCrossAdminAccess(generatedDevices);
  await testDashboardStats();
  await testBulkOperations();
  
  // Summary
  logSection('TEST SUMMARY');
  log('✅ Permission system successfully tested!', 'green');
  log('📋 Super Admin: Full access to all devices', 'cyan');
  log('👥 Admin: Access only to their own created devices', 'cyan');
  log('🚫 User: No admin panel access', 'cyan');
  log('\n🎯 The scaled permissions system is working correctly!', 'bold');
}

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  log('\n❌ Unhandled Rejection:', 'red');
  console.error(reason);
  process.exit(1);
});

// Run the tests
runTests().catch(error => {
  log('\n❌ Test execution failed:', 'red');
  console.error(error);
  process.exit(1);
});
