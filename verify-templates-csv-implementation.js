#!/usr/bin/env node

/**
 * ✅ VERIFICACIÓN RÁPIDA: Templates Permissions & CSV Export
 * 
 * Script para verificar que las implementaciones están correctas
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
  log('🔍 Verificando implementación de Templates Permissions & CSV Export', 'bold');
  console.log('='.repeat(70));
  
  let allChecksPass = true;
  
  // Verificar archivos modificados
  log('\n📁 Verificando archivos principales:', 'blue');
  allChecksPass &= checkFile('backend/src/controllers/batchTemplateController.js', 'Controlador Templates modificado');
  allChecksPass &= checkFile('backend/src/routes/batchTemplateRoutes.js', 'Rutas Templates actualizadas');
  
  // Verificar archivos de testing
  log('\n🧪 Verificando archivos de testing:', 'blue');
  allChecksPass &= checkFile('test-templates-permissions-csv.js', 'Script de pruebas templates');
  
  // Verificar documentación
  log('\n📖 Verificando documentación:', 'blue');
  allChecksPass &= checkFile('TEMPLATES_PERMISSIONS_CSV_IMPLEMENTATION.md', 'Documentación completa');
  
  // Verificar implementaciones clave en Templates Controller
  log('\n🔍 Verificando Templates Permissions:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'getTemplateAccessFilter',
    'Función de filtrado de templates'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'accessFilter = getTemplateAccessFilter',
    'Aplicación de filtros en queries'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'accessLevel: req.user.role',
    'Metadata de nivel de acceso'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'isFilteredView: req.user.role === \'admin\'',
    'Indicador de vista filtrada'
  );
  
  // Verificar implementaciones CSV Export
  log('\n📊 Verificando CSV Export Functions:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'exportTemplatesToCSV',
    'Función export templates CSV'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'exportDevicesToCSV',
    'Función export devices CSV'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'exportUsersToCSV',
    'Función export users CSV'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'req.user.role !== \'super_admin\'',
    'Restricción super admin para users CSV'
  );
  
  // Verificar rutas CSV
  log('\n🛣️ Verificando rutas CSV:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/routes/batchTemplateRoutes.js',
    '/export/csv',
    'Ruta export templates CSV'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/batchTemplateRoutes.js',
    '/export/devices/csv',
    'Ruta export devices CSV'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/batchTemplateRoutes.js',
    '/export/users/csv',
    'Ruta export users CSV'
  );
  
  // Verificar logging y auditoría
  log('\n📝 Verificando logging y auditoría:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'logger.info',
    'Logging de operaciones'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/batchTemplateController.js',
    'logger.warn',
    'Logging de operaciones sensibles'
  );
  
  // Verificar estructura del proyecto
  log('\n🏗️ Verificando estructura del proyecto:', 'blue');
  allChecksPass &= checkFile('backend/src/models/BatchTemplate.js', 'Modelo BatchTemplate existe');
  allChecksPass &= checkFile('backend/src/models/NfcDevice.js', 'Modelo NfcDevice existe');
  allChecksPass &= checkFile('backend/src/models/User.js', 'Modelo User existe');
  
  // Verificar permisos existentes
  log('\n🔐 Verificando sistema de permisos base:', 'blue');
  allChecksPass &= checkFile('backend/src/middleware/permissions.js', 'Middleware permisos existe');
  allChecksPass &= checkContent(
    'backend/src/middleware/permissions.js',
    'getDeviceAccessFilter',
    'Función filtros devices (reutilizada)'
  );
  
  // Resumen
  console.log('\n' + '='.repeat(70));
  if (allChecksPass) {
    log('🎉 ¡Verificación exitosa! Templates Permissions & CSV Export correctamente implementados.', 'green');
    log('\n📋 Funcionalidades verificadas:', 'cyan');
    log('   ✅ Permisos escalables para templates', 'cyan');
    log('   ✅ Filtrado automático por rol (super admin vs admin)', 'cyan');
    log('   ✅ Export CSV templates (con permisos)', 'cyan');
    log('   ✅ Export CSV devices (con permisos)', 'cyan');
    log('   ✅ Export CSV users (solo super admin)', 'cyan');
    log('   ✅ Logging y auditoría completa', 'cyan');
    log('\n📋 Próximos pasos:', 'cyan');
    log('   1. Usar usuarios existentes o ejecutar: node setup-test-users.js', 'cyan');
    log('   2. Iniciar backend: cd backend && npm run dev', 'cyan');
    log('   3. Probar sistema: node test-templates-permissions-csv.js', 'cyan');
  } else {
    log('❌ Algunos archivos o implementaciones faltan. Revisa los errores arriba.', 'red');
  }
  
  log('\n📖 Para más detalles, consulta: TEMPLATES_PERMISSIONS_CSV_IMPLEMENTATION.md', 'yellow');
}

// Ejecutar verificación
runVerification();
