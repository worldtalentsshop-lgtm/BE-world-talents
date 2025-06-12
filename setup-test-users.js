#!/usr/bin/env node

/**
 * 🔧 SETUP SCRIPT: Crear usuarios de prueba para sistema de permisos
 * 
 * Crea usuarios con diferentes roles para probar el sistema:
 * - Super Admin
 * - Admin (2 usuarios)
 * - User regular
 */

const { User } = require('./backend/src/models');
const bcrypt = require('bcryptjs');

const testUsers = [
  {
    email: 'superadmin@test.com',
    password: 'password123',
    firstName: 'Super',
    lastName: 'Admin',
    role: 'super_admin',
    phoneNumber: '+1234567890',
    country: 'US',
    countryName: 'United States'
  },
  {
    email: 'admin1@test.com',
    password: 'password123',
    firstName: 'Admin',
    lastName: 'One',
    role: 'admin',
    phoneNumber: '+1234567891',
    country: 'US',
    countryName: 'United States'
  },
  {
    email: 'admin2@test.com',
    password: 'password123',
    firstName: 'Admin',
    lastName: 'Two',
    role: 'admin',
    phoneNumber: '+1234567892',
    country: 'US',
    countryName: 'United States'
  },
  {
    email: 'user@test.com',
    password: 'password123',
    firstName: 'Regular',
    lastName: 'User',
    role: 'user',
    phoneNumber: '+1234567893',
    country: 'US',
    countryName: 'United States'
  }
];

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

async function createTestUsers() {
  log('🔧 Setting up test users for scaled permissions system', 'bold');
  console.log('='.repeat(60));
  
  try {
    for (const userData of testUsers) {
      log(`\n👤 Creating ${userData.role}: ${userData.email}`, 'blue');
      
      // Check if user already exists
      const existingUser = await User.findOne({ where: { email: userData.email } });
      
      if (existingUser) {
        // Update existing user
        await existingUser.update({
          role: userData.role,
          firstName: userData.firstName,
          lastName: userData.lastName,
          phoneNumber: userData.phoneNumber,
          country: userData.country,
          countryName: userData.countryName,
          isActive: true,
          isVerified: true
        });
        log(`   ✅ Updated existing user with role: ${userData.role}`, 'green');
      } else {
        // Create new user
        const newUser = await User.create({
          ...userData,
          isActive: true,
          isVerified: true
        });
        log(`   ✅ Created new user with role: ${userData.role}`, 'green');
      }
    }
    
    log('\n🎉 Test users setup completed!', 'bold');
    log('\nUsers created/updated:', 'cyan');
    testUsers.forEach(user => {
      log(`   ${user.role.padEnd(12)} | ${user.email}`, 'cyan');
    });
    
    log('\n📝 Next steps:', 'yellow');
    log('   1. Start your backend server: cd backend && npm run dev', 'yellow');
    log('   2. Run the permission tests: node test-scaled-permissions.js', 'yellow');
    
  } catch (error) {
    log('\n❌ Error setting up test users:', 'red');
    console.error(error);
    process.exit(1);
  }
}

// Run the setup
createTestUsers().then(() => {
  process.exit(0);
}).catch(error => {
  log('\n❌ Setup failed:', 'red');
  console.error(error);
  process.exit(1);
});
