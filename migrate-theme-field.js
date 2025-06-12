#!/usr/bin/env node

/**
 * 🎨 MIGRATION SCRIPT: Add theme field to existing users
 * 
 * Agrega el campo theme='light' a todos los usuarios existentes
 * que no tengan este campo configurado.
 */

const { User } = require('./backend/src/models');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function migrateThemeField() {
  log('🎨 Starting theme field migration for existing users', 'bold');
  console.log('='.repeat(60));
  
  try {
    // Find users without theme field or with null theme
    const usersToUpdate = await User.findAll({
      where: {
        theme: null
      }
    });
    
    log(`\n📊 Found ${usersToUpdate.length} users without theme preference`, 'cyan');
    
    if (usersToUpdate.length === 0) {
      log('✅ All users already have theme preferences set', 'green');
      return;
    }
    
    // Update users to have default 'light' theme
    const updateResult = await User.update(
      { theme: 'light' },
      { 
        where: { theme: null }
      }
    );
    
    log(`\n✅ Successfully updated ${updateResult[0]} users with default 'light' theme`, 'green');
    
    // Verify the migration
    const usersWithTheme = await User.count({
      where: {
        theme: {
          $ne: null
        }
      }
    });
    
    const totalUsers = await User.count();
    
    log(`\n📈 Migration Summary:`, 'blue');
    log(`   Total users: ${totalUsers}`, 'cyan');
    log(`   Users with theme: ${usersWithTheme}`, 'cyan');
    log(`   Migration success: ${usersWithTheme === totalUsers ? '100%' : 'Partial'}`, 
      usersWithTheme === totalUsers ? 'green' : 'yellow');
    
    if (usersWithTheme === totalUsers) {
      log('\n🎉 Theme field migration completed successfully!', 'bold');
    } else {
      log('\n⚠️ Some users may still need manual theme assignment', 'yellow');
    }
    
  } catch (error) {
    log('\n❌ Migration failed:', 'red');
    console.error(error);
    process.exit(1);
  }
}

// Run the migration
migrateThemeField().then(() => {
  process.exit(0);
}).catch(error => {
  log('\n❌ Migration execution failed:', 'red');
  console.error(error);
  process.exit(1);
});
