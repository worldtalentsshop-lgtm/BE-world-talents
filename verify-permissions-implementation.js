#!/usr/bin/env node

/**
 * ✅ VERIFICACIÓN RÁPIDA: Sistema de Permisos Escalables
 * 
 * Script simple para verificar que las modificaciones están correctas
 */

const fs = require('fs');
const path = require('path');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const fullPath = path.join(__dirname, filePath);
  const exists = fs.existsSync(fullPath);
  const icon = exists ? '✅' : '❌';
  const color = exists ? 'green' : 'red';
  log(`${icon} ${description}`, color);
  return exists;
}

function checkContent(filePath, searchText, description) {
  const fullPath = path.join(__dirname, filePath);
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const found = content.includes(searchText);
    const icon = found ? '✅' : '❌';
    const color = found ? 'green' : 'red';
    log(`${icon} ${description}`, color);
    return found;
  } catch (error) {
    log(`❌ ${description} (file not readable)`, 'red');
    return false;
  }
}

function runVerification() {
  log('🔍 Verificando implementación del sistema de permisos escalables', 'bold');
  console.log('='.repeat(60));
  
  let allChecksPass = true;
  
  // Verificar archivos principales
  log('\n📁 Verificando archivos modificados:', 'blue');
  allChecksPass &= checkFile('backend/src/middleware/permissions.js', 'Middleware de permisos actualizado');
  allChecksPass &= checkFile('backend/src/controllers/nfcAdminController.js', 'Controlador NFC Admin modificado');
  
  // Verificar archivos de testing
  log('\n🧪 Verificando archivos de testing:', 'blue');
  allChecksPass &= checkFile('test-scaled-permissions.js', 'Script de pruebas automáticas');
  allChecksPass &= checkFile('setup-test-users.js', 'Script de configuración de usuarios');
  
  // Verificar documentación
  log('\n📖 Verificando documentación:', 'blue');
  allChecksPass &= checkFile('SCALED_PERMISSIONS_IMPLEMENTATION.md', 'Documentación completa');
  
  // Verificar contenido específico
  log('\n🔍 Verificando implementaciones clave:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/middleware/permissions.js',
    'getDeviceAccessFilter',
    'Función de filtrado por acceso'
  );
  allChecksPass &= checkContent(
    'backend/src/middleware/permissions.js',
    'requireDeviceAccess',
    'Middleware de verificación de acceso'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/nfcAdminController.js',
    'accessFilter = getDeviceAccessFilter',
    'Aplicación de filtros en controlador'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/nfcAdminController.js',
    'requireDeviceAccess',
    'Uso del middleware en controlador'
  );
  
  // Verificar estructura del proyecto
  log('\n🏗️ Verificando estructura del proyecto:', 'blue');
  allChecksPass &= checkFile('backend/src/models/NfcDevice.js', 'Modelo NfcDevice existe');
  allChecksPass &= checkFile('backend/src/models/User.js', 'Modelo User existe');
  allChecksPass &= checkFile('backend/src/routes/nfcAdminRoutes.js', 'Rutas admin NFC existen');
  
  // Resumen
  console.log('\n' + '='.repeat(60));
  if (allChecksPass) {
    log('🎉 ¡Verificación exitosa! El sistema de permisos escalables está correctamente implementado.', 'green');
    log('\n📋 Próximos pasos:', 'cyan');
    log('   1. Ejecutar: node setup-test-users.js', 'cyan');
    log('   2. Iniciar backend: cd backend && npm run dev', 'cyan');
    log('   3. Probar sistema: node test-scaled-permissions.js', 'cyan');
  } else {
    log('❌ Algunos archivos o implementaciones faltan. Revisa los errores arriba.', 'red');
  }
  
  log('\n📖 Para más detalles, consulta: SCALED_PERMISSIONS_IMPLEMENTATION.md', 'yellow');
}

// Ejecutar verificación
runVerification();
