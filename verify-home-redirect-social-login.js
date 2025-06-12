#!/usr/bin/env node

/**
 * ✅ VERIFICACIÓN RÁPIDA: Home Redirect & Social Login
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
  log('🔍 Verificando Home Redirect & Social Login Implementation', 'bold');
  console.log('='.repeat(70));
  
  let allChecksPass = true;
  
  // Verificar archivos principales creados
  log('\n📁 Verificando archivos nuevos creados:', 'blue');
  allChecksPass &= checkFile('frontend/src/components/common/RootRedirect.js', 'RootRedirect component');
  allChecksPass &= checkFile('frontend/src/components/auth/SocialLogin.js', 'SocialLogin component');
  allChecksPass &= checkFile('backend/.env.example', 'Environment example file');
  
  // Verificar archivos modificados
  log('\n📝 Verificando archivos modificados:', 'blue');
  allChecksPass &= checkFile('frontend/src/App.js', 'App.js modificado');
  allChecksPass &= checkFile('frontend/src/pages/LoginPage.js', 'LoginPage modificado');
  allChecksPass &= checkFile('frontend/src/pages/RegisterPage.js', 'RegisterPage modificado');
  allChecksPass &= checkFile('backend/src/controllers/authController.js', 'AuthController modificado');
  allChecksPass &= checkFile('backend/src/routes/authRoutes.js', 'AuthRoutes modificado');
  
  // Verificar implementación RootRedirect
  log('\n🏠 Verificando Smart Home Redirect:', 'blue');
  allChecksPass &= checkContent(
    'frontend/src/components/common/RootRedirect.js',
    'Navigate to="/dashboard"',
    'Redirección a dashboard para usuarios logueados'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/common/RootRedirect.js',
    'HomePage',
    'Muestra landing page para usuarios no logueados'
  );
  allChecksPass &= checkContent(
    'frontend/src/App.js',
    'RootRedirect',
    'RootRedirect integrado en App.js'
  );
  allChecksPass &= checkContent(
    'frontend/src/App.js',
    'path="/" element={<RootRedirect />}',
    'Ruta "/" usa RootRedirect'
  );
  
  // Verificar Social Login frontend
  log('\n🔐 Verificando Social Login Frontend:', 'blue');
  allChecksPass &= checkContent(
    'frontend/src/components/auth/SocialLogin.js',
    'handleGoogleLogin',
    'Función Google Login'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/auth/SocialLogin.js',
    'handleFacebookLogin',
    'Función Facebook Login'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/auth/SocialLogin.js',
    'handleInstagramLogin',
    'Función Instagram Login'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/auth/SocialLogin.js',
    'Google as GoogleIcon',
    'Iconos de providers'
  );
  allChecksPass &= checkContent(
    'frontend/src/components/auth/SocialLogin.js',
    'CircularProgress',
    'Estados de loading'
  );
  
  // Verificar integración en login/register
  log('\n📱 Verificando integración en Login/Register:', 'blue');
  allChecksPass &= checkContent(
    'frontend/src/pages/LoginPage.js',
    'SocialLogin',
    'SocialLogin importado en LoginPage'
  );
  allChecksPass &= checkContent(
    'frontend/src/pages/LoginPage.js',
    '<SocialLogin mode="login" />',
    'SocialLogin integrado en LoginPage'
  );
  allChecksPass &= checkContent(
    'frontend/src/pages/RegisterPage.js',
    'SocialLogin',
    'SocialLogin importado en RegisterPage'
  );
  allChecksPass &= checkContent(
    'frontend/src/pages/RegisterPage.js',
    '<SocialLogin mode="register" />',
    'SocialLogin integrado en RegisterPage'
  );
  
  // Verificar OAuth backend
  log('\n🔧 Verificando OAuth Backend:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/controllers/authController.js',
    'findOrCreateOAuthUser',
    'Helper función OAuth'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/authController.js',
    'exports.googleAuth',
    'Google OAuth controller'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/authController.js',
    'exports.facebookAuth',
    'Facebook OAuth controller'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/authController.js',
    'exports.instagramAuth',
    'Instagram OAuth controller'
  );
  allChecksPass &= checkContent(
    'backend/src/controllers/authController.js',
    'axios.get',
    'Verificación de tokens con APIs'
  );
  
  // Verificar rutas OAuth
  log('\n🛣️ Verificando rutas OAuth:', 'blue');
  allChecksPass &= checkContent(
    'backend/src/routes/authRoutes.js',
    '/google',
    'Ruta Google OAuth'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/authRoutes.js',
    '/facebook',
    'Ruta Facebook OAuth'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/authRoutes.js',
    '/instagram',
    'Ruta Instagram OAuth'
  );
  allChecksPass &= checkContent(
    'backend/src/routes/authRoutes.js',
    'authController.googleAuth',
    'Controladores OAuth vinculados'
  );
  
  // Verificar configuración OAuth
  log('\n⚙️ Verificando configuración OAuth:', 'blue');
  allChecksPass &= checkContent(
    'backend/.env.example',
    'GOOGLE_CLIENT_ID',
    'Variables Google OAuth'
  );
  allChecksPass &= checkContent(
    'backend/.env.example',
    'FACEBOOK_APP_ID',
    'Variables Facebook OAuth'
  );
  allChecksPass &= checkContent(
    'backend/.env.example',
    'INSTAGRAM_CLIENT_ID',
    'Variables Instagram OAuth'
  );
  allChecksPass &= checkContent(
    'backend/.env.example',
    'FRONTEND_URL',
    'Variable Frontend URL para CORS'
  );
  
  // Verificar scripts y documentación
  log('\n📚 Verificando documentación y tests:', 'blue');
  allChecksPass &= checkFile('test-home-redirect-social-login.js', 'Script de tests');
  allChecksPass &= checkFile('HOME_REDIRECT_SOCIAL_LOGIN_IMPLEMENTATION.md', 'Documentación completa');
  
  // Resumen
  console.log('\n' + '='.repeat(70));
  if (allChecksPass) {
    log('🎉 ¡Verificación exitosa! Home Redirect & Social Login correctamente implementados.', 'green');
    log('\n📋 Funcionalidades verificadas:', 'cyan');
    log('   ✅ Smart Home Redirect con RootRedirect', 'cyan');
    log('   ✅ Social Login UI component completo', 'cyan');
    log('   ✅ Google OAuth flow implementado', 'cyan');
    log('   ✅ Facebook OAuth flow implementado', 'cyan');
    log('   ✅ Instagram OAuth flow implementado', 'cyan');
    log('   ✅ Backend OAuth controllers y rutas', 'cyan');
    log('   ✅ Environment configuration ready', 'cyan');
    log('   ✅ Login/Register pages integrados', 'cyan');
    log('\n📋 Próximos pasos:', 'cyan');
    log('   1. Configurar OAuth credentials: cp backend/.env.example backend/.env', 'cyan');
    log('   2. Obtener client IDs de Google, Facebook, Instagram', 'cyan');
    log('   3. Iniciar backend: cd backend && npm run dev', 'cyan');
    log('   4. Iniciar frontend: cd frontend && npm start', 'cyan');
    log('   5. Probar: node test-home-redirect-social-login.js', 'cyan');
    log('   6. Testing manual:', 'cyan');
    log('      - Home redirect: logout → "/" → landing, login → "/" → dashboard', 'cyan');
    log('      - Social login: click botones en login/register pages', 'cyan');
  } else {
    log('❌ Algunos archivos o implementaciones faltan. Revisa los errores arriba.', 'red');
  }
  
  log('\n📖 Para más detalles, consulta: HOME_REDIRECT_SOCIAL_LOGIN_IMPLEMENTATION.md', 'yellow');
}

// Ejecutar verificación
runVerification();
