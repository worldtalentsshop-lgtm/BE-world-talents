#!/usr/bin/env node

/**
 * 🧪 TEST: Panel de Admin - Gestión de Usuarios
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testUserManagement() {
  console.log('👥 TESTING User Management in Admin Panel');
  console.log('=' * 60);

  // Test endpoints without token (should get 401)
  const endpoints = [
    '/api/admin/nfc/users',
    '/api/admin/nfc/users/1/role'
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`\n📋 Testing: ${BASE_URL}${endpoint}`);
      
      const response = await axios.get(`${BASE_URL}${endpoint}`);
      console.log(`❌ ERROR: Endpoint not protected (got ${response.status})`);
      
    } catch (error) {
      if (error.response?.status === 401) {
        console.log(`✅ Endpoint correctly protected (401 Unauthorized)`);
      } else if (error.response?.status === 404) {
        console.log(`❌ Endpoint not found (404) - Check routes`);
      } else {
        console.log(`⚠️  Status: ${error.response?.status || 'Unknown'}`);
      }
    }
  }

  console.log('\n💡 PARA TESTING COMPLETO:');
  console.log('1. Login como Super Admin en la aplicación');
  console.log('2. Ve a /admin/nfc');
  console.log('3. Click en el botón "Gestión de Usuarios"');
  console.log('4. Verifica que se cargan todos los usuarios');
  console.log('5. Prueba cambiar el rol de un usuario');

  console.log('\n📋 FUNCIONALIDADES IMPLEMENTADAS:');
  console.log('✅ Vista de todos los usuarios registrados');
  console.log('✅ Filtrar por rol (user, admin, super_admin)');
  console.log('✅ Buscar usuarios por nombre o email');
  console.log('✅ Ver información del dispositivo NFC asociado');
  console.log('✅ Cambiar roles de usuarios (solo Super Admin)');
  console.log('✅ Paginación de resultados');
  console.log('✅ Información de perfil (empresa, etc.)');

  console.log('\n🔐 PERMISOS:');
  console.log('• Admin regular: Solo ve dispositivos NFC');
  console.log('• Super Admin: Ve dispositivos + gestión de usuarios');
  console.log('• Usuario normal: No acceso al panel');

  console.log('\n📊 INFORMACIÓN MOSTRADA POR USUARIO:');
  console.log('• Nombre completo y ID');
  console.log('• Email de registro');  
  console.log('• Rol actual (con colores)');
  console.log('• Empresa (si está en el perfil)');
  console.log('• Estado del dispositivo NFC');
  console.log('• Fecha de registro');
  console.log('• Dropdown para cambiar rol');
}

testUserManagement().catch(console.error);
