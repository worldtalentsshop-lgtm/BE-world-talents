#!/usr/bin/env node

/**
 * SIMPLE FIX: Usar Sequelize para migrar external_id
 * Este script funciona desde el directorio backend
 */

// ⚡ CARGA DE VARIABLES DE ENTORNO PRIMERO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = path.join(__dirname, '.env.local');
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const { User } = require('./src/models');
const crypto = require('crypto');

// Helper para generar external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function fixExternalId() {
  console.log('🔧 FIXING external_id using Sequelize...\n');
  
  try {
    // 1. Sincronizar modelo (esto crea la columna si no existe)
    console.log('1. Syncing User model...');
    await User.sync({ alter: true });
    console.log('✅ User model synced\n');
    
    // 2. Buscar usuarios sin external_id
    console.log('2. Finding users without external_id...');
    const usersWithoutId = await User.findAll({
      where: {
        externalId: null
      }
    });
    
    console.log(`📊 Found ${usersWithoutId.length} users without external_id\n`);
    
    if (usersWithoutId.length === 0) {
      console.log('✅ All users already have external_id');
      return;
    }
    
    // 3. Generar external_ids
    console.log('3. Generating external_ids...');
    const generatedIds = new Set();
    
    for (const user of usersWithoutId) {
      let externalId;
      
      // Generar ID único
      do {
        externalId = generateExternalId();
      } while (generatedIds.has(externalId));
      
      generatedIds.add(externalId);
      
      // Actualizar usuario
      await user.update({ externalId });
      
      console.log(`✅ User ${user.id} (${user.firstName} ${user.lastName}): ${externalId}`);
    }
    
    // 4. Verificación final
    console.log('\n4. Final verification...');
    const totalUsers = await User.count();
    const usersWithId = await User.count({
      where: {
        externalId: { $ne: null }
      }
    });
    
    console.log(`📊 Total users: ${totalUsers}`);
    console.log(`📊 Users with external_id: ${usersWithId}`);
    
    if (totalUsers === usersWithId) {
      console.log('\n🎉 SUCCESS! All users now have external_id');
      console.log('🔄 You can now restart your backend server.');
    } else {
      console.log('\n⚠️  Some users still missing external_id');
    }
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    
    if (error.name === 'SequelizeConnectionError') {
      console.error('\n🔧 Database connection failed. Check:');
      console.error('   1. MySQL server is running');
      console.error('   2. Database credentials in .env');
      console.error('   3. Database exists');
    }
    
    throw error;
  }
}

// Ejecutar fix
fixExternalId()
  .then(() => {
    console.log('\n✅ Fix completed successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Failed:', error.message);
    process.exit(1);
  });
