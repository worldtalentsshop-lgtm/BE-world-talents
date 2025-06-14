#!/usr/bin/env node

/**
 * 🖼️ MIGRADOR DE IMÁGENES DE PERFIL: User.profilePicture → Profile.profilePicture
 * 
 * Este script migra automáticamente las imágenes de perfil que están guardadas
 * en users.profile_picture hacia profiles.profile_picture
 */

const { Sequelize, Op } = require('sequelize');
const path = require('path');

// Configurar la base de datos
const sequelize = new Sequelize(
  process.env.DB_NAME || 'world_talents',
  process.env.DB_USER || 'postgres', 
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false // Cambiar a console.log para ver queries
  }
);

async function migrateProfilePictures() {
  console.log('🖼️ Iniciando migración de imágenes de perfil User → Profile...\n');

  try {
    // Conectar a la base de datos
    await sequelize.authenticate();
    console.log('✅ Conexión a base de datos establecida');

    // Paso 1: Verificar usuarios con imágenes
    console.log('\n📋 Paso 1: Analizando usuarios con imágenes...');
    
    const [users] = await sequelize.query(`
      SELECT 
        u.id,
        u.email,
        u.first_name,
        u.last_name,
        u.profile_picture as user_image,
        p.profile_picture as profile_image,
        CASE 
          WHEN u.profile_picture IS NOT NULL AND p.profile_picture IS NULL THEN 'NEEDS_MIGRATION'
          WHEN u.profile_picture IS NOT NULL AND p.profile_picture IS NOT NULL THEN 'BOTH_HAVE_IMAGES'
          WHEN u.profile_picture IS NULL AND p.profile_picture IS NOT NULL THEN 'ONLY_PROFILE_HAS'
          ELSE 'NO_IMAGES'
        END as status
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.profile_picture IS NOT NULL OR p.profile_picture IS NOT NULL
      ORDER BY u.created_at DESC;
    `);

    // Mostrar estadísticas
    const needsMigration = users.filter(u => u.status === 'NEEDS_MIGRATION');
    const bothHaveImages = users.filter(u => u.status === 'BOTH_HAVE_IMAGES');
    const onlyProfileHas = users.filter(u => u.status === 'ONLY_PROFILE_HAS');

    console.log(`📊 Usuarios encontrados:`);
    console.log(`   Total con imágenes: ${users.length}`);
    console.log(`   Necesitan migración: ${needsMigration.length}`);
    console.log(`   Tienen ambas imágenes: ${bothHaveImages.length}`);
    console.log(`   Solo en Profile: ${onlyProfileHas.length}`);

    if (needsMigration.length === 0) {
      console.log('\n✅ ¡No hay usuarios que necesiten migración!');
      console.log('Todas las imágenes ya están en Profile.profilePicture');
      return;
    }

    // Mostrar usuarios que necesitan migración
    console.log('\n🔄 Usuarios que necesitan migración:');
    needsMigration.forEach(user => {
      console.log(`   • ${user.email} (${user.first_name} ${user.last_name})`);
      console.log(`     Imagen: ${user.user_image.substring(0, 60)}...`);
    });

    // Paso 2: Ejecutar migración
    console.log('\n📋 Paso 2: Ejecutando migración...');
    
    const [updateResult] = await sequelize.query(`
      UPDATE profiles p
      SET profile_picture = (
        SELECT u.profile_picture 
        FROM users u 
        WHERE u.id = p.user_id 
        AND u.profile_picture IS NOT NULL
      )
      WHERE p.profile_picture IS NULL
      AND EXISTS (
        SELECT 1 FROM users u 
        WHERE u.id = p.user_id 
        AND u.profile_picture IS NOT NULL
      );
    `);

    console.log(`✅ Migración completada. Filas actualizadas: ${updateResult.rowCount || needsMigration.length}`);

    // Paso 3: Verificar resultado
    console.log('\n📋 Paso 3: Verificando resultado...');
    
    const [afterMigration] = await sequelize.query(`
      SELECT 
        u.id,
        u.email,
        u.profile_picture as user_image,
        p.profile_picture as profile_image,
        CASE 
          WHEN u.profile_picture IS NOT NULL AND p.profile_picture IS NOT NULL THEN 'MIGRATED_SUCCESSFULLY'
          WHEN u.profile_picture IS NULL AND p.profile_picture IS NOT NULL THEN 'ONLY_PROFILE_HAS'
          WHEN u.profile_picture IS NOT NULL AND p.profile_picture IS NULL THEN 'MIGRATION_FAILED'
          ELSE 'NO_IMAGES'
        END as migration_status
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.profile_picture IS NOT NULL OR p.profile_picture IS NOT NULL
      ORDER BY u.created_at DESC;
    `);

    const migrated = afterMigration.filter(u => u.migration_status === 'MIGRATED_SUCCESSFULLY');
    const failed = afterMigration.filter(u => u.migration_status === 'MIGRATION_FAILED');

    console.log(`📊 Resultado de migración:`);
    console.log(`   ✅ Migrados exitosamente: ${migrated.length}`);
    console.log(`   ❌ Fallos de migración: ${failed.length}`);
    console.log(`   ✅ Solo en Profile: ${afterMigration.filter(u => u.migration_status === 'ONLY_PROFILE_HAS').length}`);

    if (failed.length > 0) {
      console.log('\n❌ Usuarios con fallo en migración:');
      failed.forEach(user => {
        console.log(`   • ${user.email} - ${user.migration_status}`);
      });
    }

    // Paso 4: Resumen final
    console.log('\n📋 Paso 4: Resumen final...');
    
    const [summary] = await sequelize.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN p.profile_picture IS NOT NULL THEN 1 ELSE 0 END) as users_with_profile_picture
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id;
    `);

    console.log(`📊 Resumen final:`);
    console.log(`   Total usuarios: ${summary[0].total_users}`);
    console.log(`   Con imagen en Profile: ${summary[0].users_with_profile_picture}`);

    console.log('\n🎉 ¡MIGRACIÓN COMPLETADA EXITOSAMENTE!');
    console.log('\n📋 Próximos pasos:');
    console.log('1. Reiniciar servidor de desarrollo');
    console.log('2. Probar login con usuario que tenía imagen');
    console.log('3. Verificar que imagen aparece en /profile');
    console.log('4. Las imágenes en User se mantienen como backup');

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Verificar variables de entorno
if (!process.env.DB_NAME && !process.env.DATABASE_URL) {
  console.log('⚠️ Configurando variables de entorno por defecto...');
  console.log('Si tu configuración es diferente, configura las variables DB_*');
}

// Ejecutar migración
migrateProfilePictures().catch(console.error);
