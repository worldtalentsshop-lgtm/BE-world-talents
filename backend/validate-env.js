#!/usr/bin/env node

/**
 * 🔍 SCRIPT DE VALIDACIÓN DE VARIABLES DE ENTORNO
 * Usado para debuggear problemas de configuración en Docker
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

console.log('=== 🔍 VALIDACIÓN DE VARIABLES DE ENTORNO ===');
console.log('🐳 Running in Docker:', isInDocker);
console.log('NODE_ENV:', process.env.NODE_ENV || 'NOT_SET');
console.log('DB_HOST:', process.env.DB_HOST || 'NOT_SET');
console.log('DB_USER:', process.env.DB_USER || 'NOT_SET');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? 'SET' : 'NOT_SET');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? 'SET' : 'NOT_SET');
console.log('GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI || 'NOT_SET');
console.log('FRONTEND_URL:', process.env.FRONTEND_URL || 'NOT_SET');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'SET' : 'NOT_SET');
console.log('=============================================');

// Probar conexión simple a la base de datos
async function testDatabaseConnection() {
  try {
    const sequelize = require('./src/config/database');
    await sequelize.authenticate();
    console.log('✅ Conexión a base de datos OK');
    await sequelize.close();
  } catch (error) {
    console.log('❌ Error de conexión a base de datos:', error.message);
  }
}

if (require.main === module) {
  testDatabaseConnection().then(() => {
    console.log('🎯 Validación completada');
    process.exit(0);
  }).catch((error) => {
    console.error('❌ Error en validación:', error.message);
    process.exit(1);
  });
}