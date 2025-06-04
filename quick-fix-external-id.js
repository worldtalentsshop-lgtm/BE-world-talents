#!/usr/bin/env node

/**
 * QUICK FIX: Agregar external_id y migrar usuarios existentes
 * 
 * Este script soluciona el error "Unknown column 'User.external_id'"
 */

const mysql = require('mysql2/promise');
const crypto = require('crypto');
require('dotenv').config({ path: './backend/.env' });

// Helper para generar external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function quickFixExternalId() {
  console.log('🔧 QUICK FIX: Adding external_id column and migrating users\n');
  
  let connection;
  
  try {
    // Conectar a la base de datos
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'rootpassword',
      database: process.env.DB_NAME || 'world_talents'
    });
    
    console.log('✅ Connected to database');
    
    // 1. Verificar si la columna ya existe
    console.log('\n1. Checking if external_id column exists...');
    
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'external_id'
    `, [process.env.DB_NAME || 'world_talents']);
    
    if (columns.length > 0) {
      console.log('✅ external_id column already exists');
    } else {
      console.log('📝 Adding external_id column...');
      
      // Agregar columna
      await connection.execute(`
        ALTER TABLE users 
        ADD COLUMN external_id VARCHAR(32) NULL 
        COMMENT 'Public-safe external identifier for URLs'
      `);
      
      console.log('✅ external_id column added');
      
      // Agregar índice único
      try {
        await connection.execute(`
          CREATE UNIQUE INDEX idx_users_external_id ON users(external_id)
        `);
        console.log('✅ Unique index created');
      } catch (indexError) {
        if (indexError.code === 'ER_DUP_KEYNAME') {
          console.log('⚠️  Index already exists, skipping...');
        } else {
          throw indexError;
        }
      }
    }
    
    // 2. Buscar usuarios sin external_id
    console.log('\n2. Finding users without external_id...');
    
    const [usersWithoutId] = await connection.execute(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE external_id IS NULL
    `);
    
    console.log(`📊 Found ${usersWithoutId.length} users without external_id`);
    
    if (usersWithoutId.length === 0) {
      console.log('✅ All users already have external_id');
      return;
    }
    
    // 3. Generar y asignar external_ids
    console.log('\n3. Generating external_ids...');
    
    const generatedIds = new Set();
    
    for (const user of usersWithoutId) {
      let externalId;
      
      // Generar ID único
      do {
        externalId = generateExternalId();
      } while (generatedIds.has(externalId));
      
      generatedIds.add(externalId);
      
      // Actualizar usuario
      await connection.execute(`
        UPDATE users 
        SET external_id = ? 
        WHERE id = ?
      `, [externalId, user.id]);
      
      console.log(`✅ User ${user.id} (${user.first_name} ${user.last_name}): ${externalId}`);
    }
    
    // 4. Verificación final
    console.log('\n4. Final verification...');
    
    const [totalUsers] = await connection.execute('SELECT COUNT(*) as total FROM users');
    const [usersWithId] = await connection.execute('SELECT COUNT(*) as total FROM users WHERE external_id IS NOT NULL');
    
    console.log(`📊 Total users: ${totalUsers[0].total}`);
    console.log(`📊 Users with external_id: ${usersWithId[0].total}`);
    
    if (totalUsers[0].total === usersWithId[0].total) {
      console.log('\n🎉 SUCCESS! All users now have external_id');
      console.log('\n🚀 You can now restart your backend server and the error should be fixed.');
    } else {
      console.log('\n⚠️  Some users still missing external_id');
    }
    
    // Mostrar ejemplos
    console.log('\n📖 Example external_ids generated:');
    const [samples] = await connection.execute('SELECT external_id, email FROM users LIMIT 3');
    samples.forEach(sample => {
      console.log(`   ${sample.email} → ${sample.external_id}`);
    });
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n🔧 Database connection failed. Check:');
      console.error('   1. MySQL server is running');
      console.error('   2. Database credentials in backend/.env');
      console.error('   3. Database "world_talents" exists');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n🔧 Access denied. Check database credentials in backend/.env');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n🔧 Database does not exist. Create database "world_talents" first');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Ejecutar fix
quickFixExternalId()
  .then(() => {
    console.log('\n✅ Quick fix completed successfully!');
    console.log('🔄 Restart your backend server now.');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
  });
