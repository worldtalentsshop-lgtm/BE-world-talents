#!/usr/bin/env node

/**
 * 🔍 VERIFICADOR DE IMPLEMENTACIÓN DE IMÁGENES DE PERFIL
 * 
 * Este script verifica que:
 * 1. OAuth guarde en Profile.profilePicture (no en User.profilePicture)
 * 2. Frontend lea desde Profile.profilePicture
 * 3. No haya conflictos o inconsistencias
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando implementación de imágenes de perfil...\n');

try {
  // Test 1: Verificar authController.js - implementación OAuth
  console.log('📋 Test 1: Verificando implementación OAuth en authController.js...');
  
  const authControllerPath = path.join(__dirname, 'src/controllers/authController.js');
  
  if (fs.existsSync(authControllerPath)) {
    const content = fs.readFileSync(authControllerPath, 'utf8');
    
    // Verificar que NO esté guardando en User.profilePicture
    if (content.includes('user.update') && content.includes('profilePicture')) {
      console.log('❌ PROBLEMA: OAuth podría estar guardando en User.profilePicture');
      console.log('   Buscar líneas que contengan: user.update({...profilePicture})');
    } else {
      console.log('✅ OAuth NO guarda en User.profilePicture');
    }
    
    // Verificar que SÍ esté guardando en Profile.profilePicture
    if (content.includes('user.profile.update') && content.includes('profilePicture')) {
      console.log('✅ OAuth guarda correctamente en Profile.profilePicture (usuarios existentes)');
    } else {
      console.log('❌ PROBLEMA: OAuth no actualiza Profile.profilePicture para usuarios existentes');
    }
    
    // Verificar creación de nuevos usuarios
    if (content.includes('Profile.create') && content.includes('profilePicture: profilePicture')) {
      console.log('✅ OAuth guarda correctamente en Profile.profilePicture (usuarios nuevos)');
    } else {
      console.log('❌ PROBLEMA: OAuth no guarda Profile.profilePicture para usuarios nuevos');
    }
    
  } else {
    console.log('❌ authController.js no encontrado');
  }
  
  // Test 2: Verificar modelo User - que NO se use para foto de perfil nueva
  console.log('\n📋 Test 2: Verificando modelo User.js...');
  
  const userModelPath = path.join(__dirname, 'src/models/User.js');
  
  if (fs.existsSync(userModelPath)) {
    const userContent = fs.readFileSync(userModelPath, 'utf8');
    
    if (userContent.includes('profilePicture')) {
      console.log('⚠️ NOTA: User model tiene campo profilePicture (legacy)');
      console.log('   Esto está OK - se usa para migración de datos antiguos');
    } else {
      console.log('✅ User model no tiene campo profilePicture');
    }
  } else {
    console.log('❌ User.js model no encontrado');
  }
  
  // Test 3: Verificar modelo Profile - debe tener profilePicture
  console.log('\n📋 Test 3: Verificando modelo Profile.js...');
  
  const profileModelPath = path.join(__dirname, 'src/models/Profile.js');
  
  if (fs.existsSync(profileModelPath)) {
    const profileContent = fs.readFileSync(profileModelPath, 'utf8');
    
    if (profileContent.includes('profilePicture') && profileContent.includes('TEXT')) {
      console.log('✅ Profile model tiene campo profilePicture configurado correctamente');
    } else {
      console.log('❌ PROBLEMA: Profile model no tiene campo profilePicture');
    }
  } else {
    console.log('❌ Profile.js model no encontrado');
  }
  
  // Test 4: Verificar frontend - debe leer desde profile.profilePicture
  console.log('\n📋 Test 4: Verificando frontend...');
  
  const dashboardPath = path.join(__dirname, '../frontend/src/pages/RealisticDashboard.js');
  const profilePagePath = path.join(__dirname, '../frontend/src/pages/ProfilePage.js');
  
  let frontendIssues = 0;
  
  [dashboardPath, profilePagePath].forEach((filePath, index) => {
    const fileName = path.basename(filePath);
    
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Verificar que lea desde profile.profilePicture
      if (content.includes('profile?.profilePicture') || content.includes('profile.profilePicture')) {
        console.log(`✅ ${fileName} lee correctamente desde profile.profilePicture`);
      } else {
        console.log(`❌ PROBLEMA: ${fileName} no lee desde profile.profilePicture`);
        frontendIssues++;
      }
      
      // Verificar que NO lea desde user.profilePicture
      if (content.includes('user?.profilePicture') || content.includes('user.profilePicture')) {
        console.log(`❌ PROBLEMA: ${fileName} lee desde user.profilePicture (incorrecto)`);
        frontendIssues++;
      }
      
    } else {
      console.log(`❌ ${fileName} no encontrado`);
      frontendIssues++;
    }
  });
  
  // Test 5: Verificar associaciones en models/index.js
  console.log('\n📋 Test 5: Verificando asociaciones User-Profile...');
  
  const modelsIndexPath = path.join(__dirname, 'src/models/index.js');
  
  if (fs.existsSync(modelsIndexPath)) {
    const indexContent = fs.readFileSync(modelsIndexPath, 'utf8');
    
    if (indexContent.includes('User.hasOne(Profile') && indexContent.includes('Profile.belongsTo(User')) {
      console.log('✅ Asociaciones User-Profile configuradas correctamente');
    } else {
      console.log('❌ PROBLEMA: Asociaciones User-Profile mal configuradas');
    }
  } else {
    console.log('❌ models/index.js no encontrado');
  }
  
  console.log('\n🎯 RESUMEN DE VERIFICACIÓN:');
  console.log('==========================================');
  
  if (frontendIssues === 0) {
    console.log('✅ Frontend lee correctamente desde Profile.profilePicture');
  } else {
    console.log(`❌ Frontend tiene ${frontendIssues} problemas`);
  }
  
  console.log('\n📋 IMPLEMENTACIÓN CORRECTA DEBE SER:');
  console.log('Backend:');
  console.log('  • OAuth guarda en Profile.profilePicture (NO en User.profilePicture)');
  console.log('  • User.profilePicture solo para datos legacy');
  console.log('Frontend:');
  console.log('  • Lee desde profile?.profilePicture');
  console.log('  • Nunca lee desde user?.profilePicture');
  
  console.log('\n🔧 SI HAY PROBLEMAS:');
  console.log('1. Ejecutar migración: node migrate-profile-pictures.js');
  console.log('2. Verificar que OAuth guarde en Profile');
  console.log('3. Verificar que frontend lea desde Profile');
  console.log('4. Probar con usuario que tiene imagen de Google');
  
  console.log('\n📁 ARCHIVOS DISPONIBLES:');
  console.log('• migrate-profile-pictures.js - Migración automática');
  console.log('• migrate-profile-pictures-user-to-profile.sql - Migración SQL manual');
  
} catch (error) {
  console.error('❌ Error durante verificación:', error);
  process.exit(1);
}
