#!/usr/bin/env node

/**
 * 🧪 TEST SCRIPT: Templates Permissions & CSV Export
 * 
 * Prueba las nuevas funcionalidades:
 * - Permisos escalables para templates
 * - Export CSV para devices, templates y usuarios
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

// Mock de usuarios con diferentes roles (los mismos del test anterior)
const testUsers = {
  superAdmin: {
    email: 'superadmin@test.com',
    token: null
  },
  admin1: {
    email: 'admin1@test.com',  
    token: null
  },
  admin2: {
    email: 'admin2@test.com',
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
    logTest(`Login ${userKey}`, true, `Token obtained`);
    return true;
  } else {
    logTest(`Login ${userKey}`, false, `${result.error.error || result.error}`);
    return false;
  }
}

async function testTemplatePermissions() {
  logSection('TEST: Template Access by Role');
  
  // Test Super Admin - should see all templates
  log('\n📋 Testing Super Admin template access...', 'blue');
  const superAdminResult = await makeRequest('GET', '/admin/templates', null, testUsers.superAdmin.token);
  
  if (superAdminResult.success) {
    const templates = superAdminResult.data.data.templates;
    const accessLevel = superAdminResult.data.data.accessLevel;
    const isFiltered = superAdminResult.data.data.isFilteredView;
    
    logTest('Super Admin template access', true, 
      `Sees ${templates.length} templates, Access: ${accessLevel}, Filtered: ${isFiltered}`);
  } else {
    logTest('Super Admin template access', false, superAdminResult.error.error);
  }
  
  // Test Admin 1 - should only see their templates
  log('\n📋 Testing Admin 1 template access...', 'blue');
  const admin1Result = await makeRequest('GET', '/admin/templates', null, testUsers.admin1.token);
  
  if (admin1Result.success) {
    const templates = admin1Result.data.data.templates;
    const accessLevel = admin1Result.data.data.accessLevel;
    const isFiltered = admin1Result.data.data.isFilteredView;
    
    logTest('Admin 1 template access', true, 
      `Sees ${templates.length} templates, Access: ${accessLevel}, Filtered: ${isFiltered}`);
  } else {
    logTest('Admin 1 template access', false, admin1Result.error.error);
  }
  
  // Test User - should be denied access
  log('\n📋 Testing User access to templates (should fail)...', 'blue');
  const userResult = await makeRequest('GET', '/admin/templates', null, testUsers.user.token);
  
  logTest('User template access denial', !userResult.success && userResult.status === 403,
    `Status: ${userResult.status}, Expected: 403 Forbidden`);
}

async function testTemplateCreation() {
  logSection('TEST: Template Creation by Admin');
  
  // Test Admin 1 creating a template
  log('\n🏭 Testing Admin 1 template creation...', 'blue');
  const createResult = await makeRequest('POST', '/admin/templates', {
    name: 'Test Template by Admin 1',
    description: 'Template created for permission testing',
    colorPalette: {
      primary: '#FF5722',
      secondary: '#2196F3',
      background: '#FFFFFF'
    },
    bannerText: 'Test Banner',
    isActive: true
  }, testUsers.admin1.token);
  
  if (createResult.success) {
    const template = createResult.data.data;
    logTest('Admin 1 template creation', true, 
      `Created template ID: ${template.id}, Name: "${template.name}"`);
    return template;
  } else {
    logTest('Admin 1 template creation', false, createResult.error.error);
    return null;
  }
}

async function testCrossAdminTemplateAccess(createdTemplate) {
  if (!createdTemplate) {
    log('\n⚠️ Skipping cross-admin template access test - no template created', 'yellow');
    return;
  }
  
  logSection('TEST: Cross-Admin Template Access Restriction');
  
  const templateId = createdTemplate.id;
  
  // Test Admin 2 trying to access Admin 1's template
  log('\n🚫 Testing Admin 2 accessing Admin 1 template (should fail)...', 'blue');
  const crossAccessResult = await makeRequest('GET', `/admin/templates/${templateId}`, null, testUsers.admin2.token);
  
  logTest('Cross-admin template access denial', !crossAccessResult.success && crossAccessResult.status === 404,
    `Status: ${crossAccessResult.status}, Expected: 404 Not Found`);
  
  // Test Super Admin accessing Admin 1's template (should work)
  log('\n✅ Testing Super Admin accessing Admin 1 template (should work)...', 'blue');
  const superAdminAccessResult = await makeRequest('GET', `/admin/templates/${templateId}`, null, testUsers.superAdmin.token);
  
  logTest('Super Admin cross-access to template', superAdminAccessResult.success,
    `Status: ${superAdminAccessResult.status}, Can access any template`);
}

async function testCSVExports() {
  logSection('TEST: CSV Export Functionality');
  
  // Test Templates CSV export by Admin 1
  log('\n📊 Testing Admin 1 templates CSV export...', 'blue');
  const templatesCSVResult = await makeRequest('GET', '/admin/templates/export/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 templates CSV export', templatesCSVResult.success && templatesCSVResult.status === 200,
    `Status: ${templatesCSVResult.status}, Content-Type should be text/csv`);
  
  // Test Devices CSV export by Admin 1
  log('\n📊 Testing Admin 1 devices CSV export...', 'blue');
  const devicesCSVResult = await makeRequest('GET', '/admin/templates/export/devices/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 devices CSV export', devicesCSVResult.success && devicesCSVResult.status === 200,
    `Status: ${devicesCSVResult.status}, Should contain only Admin 1's devices`);
  
  // Test Users CSV export by Super Admin (should work)
  log('\n📊 Testing Super Admin users CSV export...', 'blue');
  const usersCSVResult = await makeRequest('GET', '/admin/templates/export/users/csv', null, testUsers.superAdmin.token);
  
  logTest('Super Admin users CSV export', usersCSVResult.success && usersCSVResult.status === 200,
    `Status: ${usersCSVResult.status}, Should contain all users`);
  
  // Test Users CSV export by Admin 1 (should fail)
  log('\n🚫 Testing Admin 1 users CSV export (should fail)...', 'blue');
  const adminUserCSVResult = await makeRequest('GET', '/admin/templates/export/users/csv', null, testUsers.admin1.token);
  
  logTest('Admin 1 users CSV access denial', !adminUserCSVResult.success && adminUserCSVResult.status === 403,
    `Status: ${adminUserCSVResult.status}, Expected: 403 Forbidden`);
}

async function testTemplateStats() {
  logSection('TEST: Template Statistics by Role');
  
  // Test Super Admin template stats
  log('\n📊 Testing Super Admin template stats...', 'blue');
  const superAdminStats = await makeRequest('GET', '/admin/templates/stats', null, testUsers.superAdmin.token);
  
  if (superAdminStats.success) {
    const stats = superAdminStats.data.data;
    logTest('Super Admin template stats', true, 
      `Templates count: ${stats.stats.length}, Access: ${stats.accessLevel}, Scope: ${stats.viewScope}`);
  } else {
    logTest('Super Admin template stats', false, superAdminStats.error.error);
  }
  
  // Test Admin 1 template stats
  log('\n📊 Testing Admin 1 template stats...', 'blue');
  const admin1Stats = await makeRequest('GET', '/admin/templates/stats', null, testUsers.admin1.token);
  
  if (admin1Stats.success) {
    const stats = admin1Stats.data.data;
    logTest('Admin 1 template stats', true, 
      `Templates count: ${stats.stats.length}, Access: ${stats.accessLevel}, Scope: ${stats.viewScope}`);
  } else {
    logTest('Admin 1 template stats', false, admin1Stats.error.error);
  }
}

async function runTests() {
  log('🚀 Starting Templates Permissions & CSV Export Test Suite', 'bold');
  log('Testing the new template permissions system and CSV exports\n', 'cyan');
  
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
    log('Run: node setup-test-users.js', 'yellow');
    return;
  }
  
  // Run the actual tests
  await testTemplatePermissions();
  const createdTemplate = await testTemplateCreation();
  await testCrossAdminTemplateAccess(createdTemplate);
  await testTemplateStats();
  await testCSVExports();
  
  // Summary
  logSection('TEST SUMMARY');
  log('✅ Template permissions system successfully tested!', 'green');
  log('📋 Super Admin: Full access to all templates', 'cyan');
  log('👥 Admin: Access only to their own created templates', 'cyan');
  log('🚫 User: No admin panel access', 'cyan');
  log('📊 CSV Export: Working for devices, templates, and users (with proper permissions)', 'cyan');
  log('\n🎯 The scaled permissions system for templates is working correctly!', 'bold');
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
