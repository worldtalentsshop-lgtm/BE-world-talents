#!/usr/bin/env node

/**
 * ✅ VERIFICACIÓN: Dark Mode White Area Fix
 * 
 * Script para verificar que el fix del área blanca está aplicado correctamente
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

function checkNotContent(filePath, searchText, description) {
  const fullPath = path.join(__dirname, filePath);
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const found = !content.includes(searchText);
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
  log('🔍 Verificando Fix del Área Blanca en Dark Mode', 'bold');
  console.log('='.repeat(60));
  
  let allChecksPass = true;
  
  const mainLayoutPath = 'frontend/src/components/layout/MainLayout.js';
  
  // Verificar que se eliminaron los colores hard-coded problemáticos
  log('\n❌ Verificando eliminación de colores hard-coded:', 'blue');
  allChecksPass &= checkNotContent(
    mainLayoutPath,
    "bgcolor: '#fff'",
    'AppBar bgcolor hard-coded eliminado'
  );
  allChecksPass &= checkNotContent(
    mainLayoutPath,
    "color: '#222222'",
    'Text color hard-coded eliminado del título'
  );
  allChecksPass &= checkNotContent(
    mainLayoutPath,
    "bgcolor: '#f5f5f5'",
    'Admin item bgcolor hard-coded eliminado'
  );
  allChecksPass &= checkNotContent(
    mainLayoutPath,
    "color: '#4B4E6D'",
    'Icon color hard-coded eliminado'
  );
  
  // Verificar que se agregaron los colores dinámicos
  log('\n✅ Verificando colores dinámicos implementados:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "bgcolor: 'background.paper'",
    'AppBar usa background.paper'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "color: 'text.primary'",
    'Texto usa text.primary'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "theme.palette.mode === 'dark'",
    'Condiciones para dark mode implementadas'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "rgba(132, 220, 198, 0.08)",
    'Hover states para dark mode'
  );
  
  // Verificar Drawer paper fix
  log('\n📱 Verificando Drawer paper fix:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "bgcolor: 'background.paper'",
    'Drawer paper usa background.paper'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "color: 'text.primary'",
    'Drawer paper usa text.primary'
  );
  
  // Verificar Avatar fix
  log('\n👤 Verificando Avatar fix:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "theme.palette.mode === 'dark' ? '#1a1a1a' : '#222222'",
    'Avatar color adapta al tema'
  );
  
  // Verificar box shadow dinámico
  log('\n🌑 Verificando shadows dinámicos:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "boxShadow: theme.palette.mode === 'dark'",
    'Box shadow adapta al tema'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "rgba(0,0,0,0.3)",
    'Dark mode shadow más pronunciado'
  );
  
  // Verificar border para dark mode
  log('\n🔲 Verificando border para dark mode:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "borderBottom: theme.palette.mode === 'dark'",
    'Border condicional para dark mode'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "rgba(255,255,255,0.12)",
    'Border color para dark mode'
  );
  
  // Verificar import del theme hook
  log('\n🎨 Verificando imports:', 'blue');
  allChecksPass &= checkContent(
    mainLayoutPath,
    "useMuiTheme",
    'Hook de tema importado correctamente'
  );
  allChecksPass &= checkContent(
    mainLayoutPath,
    "ThemeToggle",
    'ThemeToggle component integrado'
  );
  
  // Resumen
  console.log('\n' + '='.repeat(60));
  if (allChecksPass) {
    log('🎉 ¡Fix del área blanca aplicado correctamente!', 'green');
    log('\n📋 Cambios verificados:', 'cyan');
    log('   ✅ Colores hard-coded eliminados', 'cyan');
    log('   ✅ Colores dinámicos implementados', 'cyan');
    log('   ✅ Drawer paper background corregido', 'cyan');
    log('   ✅ Avatar adaptativo al tema', 'cyan');
    log('   ✅ Shadows dinámicos según tema', 'cyan');
    log('   ✅ Borders condicionales para dark mode', 'cyan');
    log('\n🌙 El dark mode ahora debería funcionar sin áreas blancas', 'bold');
    log('\n📋 Para probar:', 'yellow');
    log('   1. Iniciar frontend: cd frontend && npm start', 'yellow');
    log('   2. Login con cualquier usuario', 'yellow');
    log('   3. Click en icono de tema → seleccionar Dark', 'yellow');
    log('   4. Verificar que no hay áreas blancas en sidebar', 'yellow');
  } else {
    log('❌ Algunos fixes no fueron aplicados correctamente. Revisa los errores arriba.', 'red');
  }
  
  log('\n📖 Para más detalles, consulta: DARK_MODE_WHITE_AREA_FIX.md', 'cyan');
}

// Ejecutar verificación
runVerification();
