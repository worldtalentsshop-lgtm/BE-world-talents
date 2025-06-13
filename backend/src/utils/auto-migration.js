#!/usr/bin/env node

/**
 * AUTO-MIGRATION: External ID setup on backend start
 * Este script se ejecuta automáticamente cuando inicia el backend
 */

// ⚡ CARGA DE VARIABLES DE ENTORNO PRIMERO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = path.join(__dirname, '../../.env.local');
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const crypto = require('crypto');

// Helper para generar external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function ensureExternalIds() {
  console.log('🔄 Checking external_id setup...');
  
  try {
    // Importar modelos dinámicamente para evitar errores de inicialización
    const { User } = require('../models');
    const sequelize = require('../config/database');
    
    // Esperar a que la conexión esté lista
    await sequelize.authenticate();
    
    // Sincronizar modelo (esto agrega la columna si no existe)
    await User.sync({ alter: true });
    
    // Buscar usuarios sin external_id
    const usersWithoutId = await User.findAll({
      where: {
        externalId: null
      }
    });
    
    if (usersWithoutId.length > 0) {
      console.log(`📝 Generating external_ids for ${usersWithoutId.length} users...`);
      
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
        console.log(`✅ User ${user.id}: ${externalId}`);
      }
      
      console.log('✅ External IDs migration completed');
    } else {
      console.log('✅ All users already have external_id');
    }
    
  } catch (error) {
    console.warn('⚠️  External ID migration failed:', error.message);
    console.warn('   This is normal on first run - will retry on next restart');
  }
}

module.exports = { ensureExternalIds };

// Si se ejecuta directamente
if (require.main === module) {
  ensureExternalIds()
    .then(() => {
      console.log('Migration check completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('Migration failed:', error.message);
      process.exit(1);
    });
}
