#!/usr/bin/env node

/**
 * 🔄 MIGRACIONES AUTOMÁTICAS COMPLETAS PARA PRODUCCIÓN
 * 
 * Ejecuta todas las migraciones necesarias para el deploy:
 * 1. Profile Pictures: users.profile_picture → profiles.profile_picture
 * 2. Dark Mode: usuarios existentes → theme='dark'
 * 3. Estructura BD: Aplicar DEFAULT 'dark' en tabla
 * 
 * Seguro para ejecutar múltiples veces (idempotente)
 */

const path = require('path');

// Cargar configuración de DB
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { Sequelize } = require('sequelize');

// Configurar conexión a base de datos
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Silenciar queries para logs más limpios
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

async function migrateProfilePictures() {
  console.log('🖼️ Migración 1/3: Profile Pictures...');
  
  try {
    // Contar usuarios que necesitan migración de fotos
    const [needsPictureMigration] = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.profile_picture IS NOT NULL 
      AND u.profile_picture != ''
      AND (p.profile_picture IS NULL OR p.profile_picture = '');
    `);
    
    const picturesToMigrate = needsPictureMigration[0].count;
    
    if (picturesToMigrate === 0) {
      console.log('   ✅ Profile pictures: No hay imágenes que migrar');
      return { migrated: 0 };
    }
    
    console.log(`   🔄 Migrando ${picturesToMigrate} imágenes de perfil...`);
    
    // Ejecutar migración de profile pictures
    await sequelize.query(`
      UPDATE profiles p
      SET profile_picture = (
        SELECT u.profile_picture 
        FROM users u 
        WHERE u.id = p.user_id 
        AND u.profile_picture IS NOT NULL
        AND u.profile_picture != ''
      )
      WHERE (p.profile_picture IS NULL OR p.profile_picture = '')
      AND EXISTS (
        SELECT 1 FROM users u 
        WHERE u.id = p.user_id 
        AND u.profile_picture IS NOT NULL
        AND u.profile_picture != ''
      );
    `);
    
    console.log(`   ✅ Profile pictures: ${picturesToMigrate} imágenes migradas`);
    return { migrated: picturesToMigrate };
    
  } catch (error) {
    console.error('   ❌ Error en migración de profile pictures:', error.message);
    throw error;
  }
}

async function migrateDarkModeStructure() {
  console.log('🌙 Migración 2/3: Dark Mode + Estructura de tabla...');
  
  try {
    // Actualizar estructura de tabla para DEFAULT 'dark'
    await sequelize.query(`
      ALTER TABLE users 
      MODIFY COLUMN theme ENUM('light', 'dark', 'auto') DEFAULT 'dark' 
      COMMENT 'User preferred theme: light, dark, or auto (system)'
    `);
    
    console.log('   ✅ Estructura de tabla actualizada: theme DEFAULT \'dark\'');
    
    // Contar usuarios que necesitan migración de tema
    const [needsThemeMigration] = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM users 
      WHERE theme IS NULL OR theme = '';
    `);
    
    const themesToMigrate = needsThemeMigration[0].count;
    
    if (themesToMigrate === 0) {
      console.log('   ✅ Dark mode: Todos los usuarios ya están en dark mode');
      return { migrated: 0 };
    }
    
    console.log(`   🔄 Migrando ${themesToMigrate} usuarios a dark mode...`);
    
    // Ejecutar migración de dark mode
    await sequelize.query(`
      UPDATE users 
      SET theme = 'dark'
      WHERE theme IS NULL OR theme = '';
    `);
    
    console.log(`   ✅ Dark mode: ${themesToMigrate} usuarios migrados`);
    return { migrated: themesToMigrate };
    
  } catch (error) {
    console.error('   ❌ Error en migración de dark mode:', error.message);
    throw error;
  }
}

async function verifyConfiguration() {
  console.log('🔄 Migración 3/3: Verificando configuración para nuevos usuarios...');
  
  try {
    // Verificar que la tabla tiene el DEFAULT correcto
    const [tableInfo] = await sequelize.query(`
      SHOW CREATE TABLE users
    `);
    
    const createStatement = tableInfo[0]['Create Table'];
    if (createStatement.includes("DEFAULT 'dark'")) {
      console.log('   ✅ Tabla configurada correctamente para nuevos usuarios con dark mode');
      return { verified: true };
    } else {
      console.log('   ⚠️  Tabla podría no tener DEFAULT \'dark\' - usando hook de Sequelize como backup');
      return { verified: false };
    }
    
  } catch (error) {
    console.error('   ❌ Error verificando estructura de tabla:', error.message);
    return { verified: false };
  }
}

async function runAllMigrations() {
  console.log('🚀 === EJECUTANDO MIGRACIONES AUTOMÁTICAS ===');
  console.log('');
  
  try {
    // Verificar conexión
    await sequelize.authenticate();
    console.log('✅ Conexión a base de datos establecida');
    console.log('');
    
    // Ejecutar migraciones secuencialmente
    const pictureResult = await migrateProfilePictures();
    const themeResult = await migrateDarkModeStructure();
    const verifyResult = await verifyConfiguration();
    
    // Resumen final
    console.log('');
    console.log('📊 === RESUMEN DE MIGRACIONES ===');
    console.log(`🖼️ Profile Pictures: ${pictureResult.migrated} migradas`);
    console.log(`🌙 Dark Mode: ${themeResult.migrated} usuarios migrados`);
    console.log(`🔄 Configuración verificada: ${verifyResult.verified ? 'SÍ' : 'NO'}`);
    
    const totalChanges = pictureResult.migrated + themeResult.migrated;
    
    if (totalChanges === 0) {
      console.log('✅ Sistema ya está actualizado - no se requirieron migraciones');
    } else {
      console.log(`✅ Total de cambios aplicados: ${totalChanges}`);
    }
    
    console.log('🎉 ¡Todas las migraciones completadas exitosamente!');
    console.log('');
    
    return {
      profilePictures: pictureResult.migrated,
      darkMode: themeResult.migrated,
      verified: verifyResult.verified,
      total: totalChanges
    };
    
  } catch (error) {
    console.error('❌ Error durante las migraciones:', error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Ejecutar solo si se llama directamente
if (require.main === module) {
  runAllMigrations()
    .then(result => {
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Migraciones fallaron:', error.message);
      process.exit(1);
    });
}

module.exports = runAllMigrations;
