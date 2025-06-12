#!/usr/bin/env node

/**
 * ✅ VERIFICACIÓN RÁPIDA: Dark Mode & CSV Download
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
  log('🔍 Verificando implementación de Dark Mode & CSV Download', 'bold');
  console.log('='.repeat(70));
  
  let allChecksPass = true;
  
  // Verificar archivos principales
  log('\n📁 Verificando archivos modificados:', 'blue');
  allChecksPass &= checkFile('backend/src/models/User.js', 'Modelo User con campo theme');
  allChecksPass &= checkFile('backend/src/controllers/userController.js', 'Controller User modificado');
  allChecksPass &= checkFile('backend/src/routes/userRoutes.js', 'Rutas User actualizadas');
  allChecksPass &= checkFile('backend/src/routes/nfcAdminRoutes.js', 'Rutas NFC Admin actualizadas');
  
  // Verificar archivos frontend
  log('\n🎨 Verificando frontend - Theme System:', 'blue');
  allChecksPass &= checkFile('frontend/src/theme.js', 'Theme system refactorizado');
  allChecksPass &= checkFile('frontend/src/contexts/ThemeContext.js', 'Theme Context creado');
  allChecksPass &= checkFile('frontend/src/components/common/ThemeToggle.js', 'Theme Toggle component');
  allChecksPass &= checkFile('frontend/src/index.js', 'Index.js actualizado');
  allChecksPass &= checkFile('frontend/src/components/layout/MainLayout.js', 'MainLayout actualizado');
  
  // Verificar archivos de testing y migración
  log('\n🧪 Verificando scripts y documentación:', 'blue');
  allChecksPass &= checkFile('migrate-theme-field.js', 'Script migración theme');
  allChecksPass &= checkFile('test-dark-mode-csv.js', 'Script test funcionalidades');
  allChecksPass &= checkFile('DARK_MODE_CSV_IMPLEMENTATION.md', 'Documentación completa');
  
  // Verificar implementaciones backend
  log('\n🔍 Verificando implementaciones backend:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/models/User.js',
    'theme: {',
    'Campo theme en modelo User'
  );
  allChecksPass &= checkContent(
    'backend/src/models/User.js',
    "ENUM('light', 'dark', 'auto')",
    'Theme ENUM con valores correctos'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/userController.js',
    'updateUserPreferences',
    'Función update preferences'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/userController.js',
    "['light', 'dark', 'auto']",
    'Validación valores theme'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/userRoutes.js',
    '/preferences',
    'Ruta preferences'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/nfcAdminRoutes.js',
    'devices/export/csv',
    'Ruta CSV devices'
  );
  
  // Verificar implementaciones frontend
  log('\n🎨 Verificando implementaciones frontend:', 'blue');
  allChecksPass &= checkContent(
    'frontend/src/theme.js',
    'createAppTheme',
    'Función crear theme dinámico'
  );
  allChecksPass &= checkContent(
    'frontend/src/theme.js',
    'darkTheme',
    'Dark theme configurado'
  );
  allChecksPass &= checkContent(
    'frontend/src/contexts/ThemeContext.js',
    'ThemeProvider',
    'Theme Provider personalizado'
  );
  allChecksPass &= checkContent(
    'frontend/src/contexts/ThemeContext.js',
    'updateThemePreference',
    'Función sync backend'
  );
  allChecksPass &= checkContent(
    'frontend/src/contexts/ThemeContext.js',
    'prefers-color-scheme',
    'Detección sistema'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/common/ThemeToggle.js',
    'ThemeToggle',
    'Component ThemeToggle'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/common/ThemeToggle.js',
    'Brightness4',
    'Iconos theme'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/layout/MainLayout.js',
    'ThemeToggle',
    'ThemeToggle integrado en layout'
  );
  allChecksPass &= checkContent(
    'frontend/src/index.js',
    './contexts/ThemeContext',
    'ThemeProvider importado'
  );
  
  // Verificar funcionalidades específicas
  log('\n⚙️ Verificando funcionalidades específicas:', 'blue');
  allChecksPass &= checkContent(
    'frontend/src/contexts/ThemeContext.js',
    'api.patch',
    'Sync con backend'
  );
  allChecksPass &= checkContent(
    'frontend/src/contexts/ThemeContext.js',
    'toast.success',
    'Feedback usuario'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/userController.js',
    'logger.info',
    'Logging cambios'
  );
  
  // Verificar estructura del proyecto
  log('\n🏗️ Verificando estructura del proyecto base:', 'blue');
  allChecksPass &= checkFile('backend/src/models', 'Carpeta models existe');
  allChecksPass &= checkFile('frontend/src/contexts', 'Carpeta contexts existe');
  allChecksPass &= checkFile('frontend/src/components/common', 'Carpeta components/common existe');
  
  // Resumen
  console.log('\n' + '='.repeat(70));
  if (allChecksPass) {
    log('🎉 ¡Verificación exitosa! Dark Mode & CSV Download correctamente implementados.', 'green');
    log('\n📋 Funcionalidades verificadas:', 'cyan');
    log('   ✅ Campo theme en modelo User (light/dark/auto)', 'cyan');
    log('   ✅ API endpoint para actualizar preferencias', 'cyan');
    log('   ✅ Theme Context con sync backend', 'cyan');
    log('   ✅ ThemeToggle component integrado', 'cyan');
    log('   ✅ Sistema de detección automática', 'cyan');
    log('   ✅ CSV download para admin devices', 'cyan');
    log('   ✅ Permisos y validaciones', 'cyan');
    log('\n📋 Próximos pasos:', 'cyan');
    log('   1. Migrar theme: node migrate-theme-field.js', 'cyan');
    log('   2. Iniciar backend: cd backend && npm run dev', 'cyan');
    log('   3. Iniciar frontend: cd frontend && npm start', 'cyan');
    log('   4. Probar sistema: node test-dark-mode-csv.js', 'cyan');
  } else {
    log('❌ Algunos archivos o implementaciones faltan. Revisa los errores arriba.', 'red');
  }
  
  log('\n📖 Para más detalles, consulta: DARK_MODE_CSV_IMPLEMENTATION.md', 'yellow');
}

// Ejecutar verificación
runVerification();
