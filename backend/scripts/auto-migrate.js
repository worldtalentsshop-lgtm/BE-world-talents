#!/usr/bin/env node

/**
 * AUTO-MIGRATION: external_id setup for Docker
 * Este script se ejecuta automáticamente en el container
 */

// ⚡ CARGA DE VARIABLES DE ENTORNO PRIMERO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = path.join(__dirname, '../.env.local');
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const { User } = require('../src/models');
const crypto = require('crypto');

// Helper para generar external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function autoMigrateExternalId() {
  console.log('🔄 Auto-migration: Checking external_id...');
  
  try {
    // 1. Sincronizar modelo para crear/actualizar columna
    console.log('📝 Syncing User model...');
    await User.sync({ alter: true });
    console.log('✅ User model synchronized');
    
    // 2. Verificar usuarios sin external_id
    const usersWithoutId = await User.findAll({
      where: {
        externalId: null
      }
    });
    
    if (usersWithoutId.length === 0) {
      console.log('✅ All users already have external_id - migration not needed');
      return true;
    }
    
    console.log(`📊 Found ${usersWithoutId.length} users without external_id`);
    console.log('🔧 Generating external_ids...');
    
    // 3. Generar external_ids únicos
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
      
      console.log(`✅ ${user.firstName} ${user.lastName}: ${externalId}`);
    }
    
    // 4. Verificación final
    const totalUsers = await User.count();
    const usersWithExternalId = await User.count({
      where: {
        externalId: { $ne: null }
      }
    });
    
    console.log(`📊 Migration summary: ${usersWithExternalId}/${totalUsers} users have external_id`);
    
    if (totalUsers === usersWithExternalId) {
      console.log('🎉 Auto-migration completed successfully!');
      return true;
    } else {
      console.log('⚠️  Auto-migration incomplete');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Auto-migration failed:', error.message);
    
    // En entorno Docker, loguear pero no fallar completamente
    if (process.env.NODE_ENV === 'production') {
      console.error('⚠️  Continuing startup despite migration failure...');
      return false;
    } else {
      throw error;
    }
  }
}

// Si se ejecuta directamente, correr la migración
if (require.main === module) {
  autoMigrateExternalId()
    .then(success => {
      console.log(success ? '✅ Migration completed' : '⚠️  Migration had issues');
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('💥 Migration script failed:', error);
      process.exit(1);
    });
}

module.exports = autoMigrateExternalId;
