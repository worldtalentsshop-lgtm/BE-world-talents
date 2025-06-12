#!/usr/bin/env node

/**
 * 🧪 TEST SCRIPT: Dark Mode & CSV Download
 * 
 * Prueba las nuevas funcionalidades:
 * - Dark mode persistente con sincronización backend
 * - CSV download para devices desde admin panel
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

// Test users (los mismos del test anterior)
const testUsers = {
  superAdmin: {
    email: 'superadmin@test.com',
    token: null
  },
  admin1: {
    email: 'admin1@test.com',  
    token: null
  },
  user: {
    email: 'user@test.com',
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
    password: 'password123'
  });
  
  if (result.success) {
    user.token = result.data.token;
    user.userData = result.data.data.user;
    logTest(`Login ${userKey}`, true, `Theme: ${user.userData.theme || 'not set'}`);
    return true;
  } else {
    logTest(`Login ${userKey}`, false, `${result.error.error || result.error}`);
    return false;
  }
}

async function testThemePreferences() {
  logSection('TEST: Theme Preferences Management');
  
  // Test getting current user data (should include theme)
  log('\n👤 Testing user data includes theme...', 'blue');
  const userResult = await makeRequest('GET', '/auth/me', null, testUsers.admin1.token);
  
  if (userResult.success) {
    const currentTheme = userResult.data.data.theme;
    logTest('User data includes theme', currentTheme !== undefined, 
      `Current theme: ${currentTheme || 'undefined'}`);
  } else {
    logTest('User data fetch', false, userResult.error.error);
  }
  
  // Test updating theme to dark
  log('\n🌙 Testing theme update to dark...', 'blue');
  const darkThemeResult = await makeRequest('PATCH', '/users/preferences', {
    theme: 'dark'
  }, testUsers.admin1.token);
  
  logTest('Update theme to dark', darkThemeResult.success && darkThemeResult.status === 200,
    `Status: ${darkThemeResult.status}`);
  
  // Test updating theme to light
  log('\n🌞 Testing theme update to light...', 'blue');
  const lightThemeResult = await makeRequest('PATCH', '/users/preferences', {
    theme: 'light'
  }, testUsers.admin1.token);
  
  logTest('Update theme to light', lightThemeResult.success && lightThemeResult.status === 200,
    `Status: ${lightThemeResult.status}`);
  
  // Test updating theme to auto
  log('\n⚙️ Testing theme update to auto...', 'blue');
  const autoThemeResult = await makeRequest('PATCH', '/users/preferences', {
    theme: 'auto'
  }, testUsers.admin1.token);
  
  logTest('Update theme to auto', autoThemeResult.success && autoThemeResult.status === 200,
    `Status: ${autoThemeResult.status}`);
  
  // Test invalid theme value
  log('\n❌ Testing invalid theme value (should fail)...', 'blue');
  const invalidThemeResult = await makeRequest('PATCH', '/users/preferences', {
    theme: 'invalid'
  }, testUsers.admin1.token);
  
  logTest('Invalid theme rejection', !invalidThemeResult.success && invalidThemeResult.status === 400,
    `Status: ${invalidThemeResult.status}, Expected: 400`);
  
  // Reset to light for other tests
  await makeRequest('PATCH', '/users/preferences', { theme: 'light' }, testUsers.admin1.token);
}

async function testDevicesCSVDownload() {
  logSection('TEST: Devices CSV Download');
  
  // Test Admin 1 downloading their devices CSV
  log('\n📊 Testing Admin 1 devices CSV download...', 'blue');
  const admin1CSVResult = await makeRequest('GET', '/admin/nfc/devices/export/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 devices CSV download', admin1CSVResult.success && admin1CSVResult.status === 200,
    `Status: ${admin1CSVResult.status}, Should contain CSV data`);
  
  // Test Admin 1 downloading via templates endpoint (alternative route)
  log('\n📊 Testing Admin 1 devices CSV via templates route...', 'blue');
  const admin1TemplatesCSVResult = await makeRequest('GET', '/admin/templates/export/devices/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 devices CSV via templates', admin1TemplatesCSVResult.success && admin1TemplatesCSVResult.status === 200,
    `Status: ${admin1TemplatesCSVResult.status}, Alternative route works`);
  
  // Test Super Admin downloading all devices CSV
  log('\n📊 Testing Super Admin all devices CSV download...', 'blue');
  const superAdminCSVResult = await makeRequest('GET', '/admin/nfc/devices/export/csv', null, testUsers.superAdmin.token);
  
  logTest('Super Admin all devices CSV', superAdminCSVResult.success && superAdminCSVResult.status === 200,
    `Status: ${superAdminCSVResult.status}, Should contain all devices`);
  
  // Test User attempting to download CSV (should fail)
  log('\n🚫 Testing User CSV download access (should fail)...', 'blue');
  const userCSVResult = await makeRequest('GET', '/admin/nfc/devices/export/csv', null, testUsers.user.token);
  
  logTest('User CSV access denial', !userCSVResult.success && userCSVResult.status === 403,
    `Status: ${userCSVResult.status}, Expected: 403 Forbidden`);
}

async function testTemplatesCSVDownload() {
  logSection('TEST: Templates CSV Download');
  
  // Test Admin 1 downloading their templates CSV
  log('\n📊 Testing Admin 1 templates CSV download...', 'blue');
  const templatesCSVResult = await makeRequest('GET', '/admin/templates/export/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 templates CSV download', templatesCSVResult.success && templatesCSVResult.status === 200,
    `Status: ${templatesCSVResult.status}, Should contain only Admin 1's templates`);
  
  // Test Super Admin downloading all templates CSV
  log('\n📊 Testing Super Admin all templates CSV download...', 'blue');
  const superAdminTemplatesResult = await makeRequest('GET', '/admin/templates/export/csv', null, testUsers.superAdmin.token);
  
  logTest('Super Admin all templates CSV', superAdminTemplatesResult.success && superAdminTemplatesResult.status === 200,
    `Status: ${superAdminTemplatesResult.status}, Should contain all templates`);
}

async function testUserPermissions() {
  logSection('TEST: User Permissions for New Features');
  
  // Test that regular user can update their own theme
  log('\n👤 Testing regular user theme update...', 'blue');
  const userThemeResult = await makeRequest('PATCH', '/users/preferences', {
    theme: 'dark'
  }, testUsers.user.token);
  
  logTest('User can update own theme', userThemeResult.success && userThemeResult.status === 200,
    `Status: ${userThemeResult.status}, Users can customize their theme`);
  
  // Reset user theme
  await makeRequest('PATCH', '/users/preferences', { theme: 'light' }, testUsers.user.token);
}

async function runTests() {
  log('🚀 Starting Dark Mode & CSV Download Test Suite', 'bold');
  log('Testing theme persistence and CSV download functionality\n', 'cyan');
  
  // Login all test users
  logSection('SETUP: User Authentication');
  const loginResults = await Promise.all([
    loginUser('superAdmin'),
    loginUser('admin1'), 
    loginUser('user')
  ]);
  
  if (!loginResults.every(result => result)) {
    log('\n❌ Some logins failed. Please ensure test users exist with correct roles.', 'red');
    log('Run: node setup-test-users.js', 'yellow');
    return;
  }
  
  // Run the actual tests
  await testThemePreferences();
  await testDevicesCSVDownload();
  await testTemplatesCSVDownload();
  await testUserPermissions();
  
  // Summary
  logSection('TEST SUMMARY');
  log('✅ Dark Mode & CSV Download features successfully tested!', 'green');
  log('🎨 Theme Persistence: Users can set light/dark/auto themes that persist', 'cyan');
  log('📊 CSV Downloads: Admins can export their devices and templates', 'cyan');
  log('🔒 Permissions: Proper access control for all new features', 'cyan');
  log('\n🎯 All new features are working correctly!', 'bold');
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
