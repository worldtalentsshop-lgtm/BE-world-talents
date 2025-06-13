#!/usr/bin/env node

/**
 * LOCAL FIX: Aplicar migración external_id con configuración local
 */

// ⚡ CARGA DE VARIABLES DE ENTORNO PRIMERO  
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: './.env' });

// Solo cargar .env.local si existe y no estamos en Docker
const envLocalPath = './.env.local';
const isInDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';

if (!isInDocker && fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const mysql = require('mysql2/promise');
const crypto = require('crypto');

// Helper para generar external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function applyMigration() {
  console.log('🔧 Applying external_id migration with local config...\n');
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword',
    database: process.env.DB_NAME || 'world_talents'
  };
  
  console.log('📋 Using config:', {
    host: config.host,
    port: config.port,
    user: config.user,
    database: config.database
  });
  
  let connection;
  
  try {
    // Conectar
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL\n');
    
    // 1. Agregar columna si no existe
    console.log('1. Adding external_id column...');
    await connection.execute(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS external_id VARCHAR(32) NULL 
      COMMENT 'Public-safe external identifier for URLs'
    `);
    console.log('✅ Column added/verified');
    
    // 2. Crear índice
    console.log('2. Creating unique index...');
    try {
      await connection.execute(`
        CREATE UNIQUE INDEX idx_users_external_id ON users(external_id)
      `);
      console.log('✅ Index created');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('✅ Index already exists');
      } else {
        throw error;
      }
    }
    
    // 3. Buscar usuarios sin external_id
    console.log('3. Finding users without external_id...');
    const [users] = await connection.execute(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE external_id IS NULL
    `);
    
    console.log(`📊 Found ${users.length} users without external_id\n`);
    
    if (users.length === 0) {
      console.log('✅ All users already have external_id');
      return;
    }
    
    // 4. Generar external_ids
    console.log('4. Generating external_ids...');
    for (const user of users) {
      const externalId = generateExternalId();
      
      await connection.execute(`
        UPDATE users 
        SET external_id = ? 
        WHERE id = ?
      `, [externalId, user.id]);
      
      console.log(`✅ ${user.first_name} ${user.last_name}: ${externalId}`);
    }
    
    // 5. Verificación
    console.log('\n5. Final verification...');
    const [stats] = await connection.execute(`
      SELECT 
        COUNT(*) as total,
        COUNT(external_id) as with_external_id
      FROM users
    `);
    
    const result = stats[0];
    console.log(`📊 Total users: ${result.total}`);
    console.log(`📊 With external_id: ${result.with_external_id}`);
    
    if (result.total === result.with_external_id) {
      console.log('\n🎉 SUCCESS! Migration completed');
      console.log('🔄 You can now restart your backend server');
    } else {
      console.log('\n⚠️  Migration incomplete');
    }
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n🔧 Connection refused. Try:');
      console.error('   1. Start MySQL: net start mysql (as admin)');
      console.error('   2. Or use XAMPP/WAMP');
      console.error('   3. Or start Docker: docker-compose up -d db');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n🔧 Access denied. Check credentials in .env.local');
    }
    
    throw error;
  } finally {
    if (connection) await connection.end();
  }
}

applyMigration()
  .then(() => {
    console.log('\n✅ Migration script completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 Failed:', error.code || error.message);
    process.exit(1);
  });
