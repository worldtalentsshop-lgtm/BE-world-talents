#!/usr/bin/env node

/**
 * MIGRATION SCRIPT: Add external-id to existing users
 * 
 * Este script:
 * 1. Agrega la columna externalId a la tabla users (si no existe)
 * 2. Genera external IDs únicos para todos los usuarios existentes
 * 3. Actualiza los registros sin afectar datos existentes
 */

const { User } = require('./src/models');
const crypto = require('crypto');

// Helper function to generate unique external ID
const generateExternalId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  return `u_${timestamp}_${random.substring(0, 8)}`;
};

async function migrateExternalIds() {
  console.log('🚀 Starting external ID migration...\n');
  
  try {
    // 1. Verificar estructura de la tabla
    console.log('1. Checking database structure...');
    
    // Force sync para agregar nueva columna si no existe
    await User.sync({ alter: true });
    console.log('✅ Database structure updated\n');
    
    // 2. Buscar usuarios sin external ID
    console.log('2. Finding users without external ID...');
    const usersWithoutExternalId = await User.findAll({
      where: {
        externalId: null
      }
    });
    
    console.log(`📊 Found ${usersWithoutExternalId.length} users without external ID\n`);
    
    if (usersWithoutExternalId.length === 0) {
      console.log('✅ All users already have external IDs. Migration not needed.\n');
      return;
    }
    
    // 3. Generar y asignar external IDs
    console.log('3. Generating external IDs...');
    
    const updates = [];
    const generatedIds = new Set(); // Para evitar duplicados
    
    for (const user of usersWithoutExternalId) {
      let externalId;
      
      // Generar ID único
      do {
        externalId = generateExternalId();
      } while (generatedIds.has(externalId));
      
      generatedIds.add(externalId);
      
      updates.push({
        id: user.id,
        externalId,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`
      });
    }
    
    console.log(`📋 Generated ${updates.length} unique external IDs\n`);
    
    // 4. Aplicar actualizaciones
    console.log('4. Applying updates...');
    
    for (const update of updates) {
      try {
        await User.update(
          { externalId: update.externalId },
          { where: { id: update.id } }
        );
        
        console.log(`✅ User ${update.id} (${update.name}): ${update.externalId}`);
      } catch (error) {
        console.error(`❌ Failed to update user ${update.id}: ${error.message}`);
      }
    }
    
    console.log('\n5. Verification...');
    
    // 5. Verificar que todos los usuarios tienen external ID
    const totalUsers = await User.count();
    const usersWithExternalId = await User.count({
      where: {
        externalId: { $ne: null }
      }
    });
    
    console.log(`📊 Total users: ${totalUsers}`);
    console.log(`📊 Users with external ID: ${usersWithExternalId}`);
    
    if (totalUsers === usersWithExternalId) {
      console.log('✅ Migration completed successfully!\n');
      console.log('🎉 All users now have external IDs for secure URL navigation.\n');
    } else {
      console.log('⚠️  Migration incomplete. Some users still missing external IDs.\n');
    }
    
    // 6. Ejemplos de uso
    console.log('📖 Usage examples:');
    console.log('   Old URL: /profile/123');
    console.log('   New URL: /profile/u_abc123_def456');
    console.log('   Both formats supported for backward compatibility\n');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    console.error('\n🔧 Troubleshooting:');
    console.error('   1. Make sure database is running');
    console.error('   2. Check database connection settings');
    console.error('   3. Verify user has permissions to alter table structure\n');
    process.exit(1);
  }
}

// Ejecutar migración
if (require.main === module) {
  migrateExternalIds()
    .then(() => {
      console.log('🏁 Migration script completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { migrateExternalIds, generateExternalId };
