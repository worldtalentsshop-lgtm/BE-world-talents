#!/usr/bin/env node

/**
 * 🔧 GENERADOR DE CONFIGURACIÓN PARA PRODUCCIÓN
 * Genera secrets y configuración segura para Render
 */

const crypto = require('crypto');

console.log('🔐 === GENERADOR DE CONFIGURACIÓN SEGURA ===');
console.log('📋 Copiar estas variables a Render Dashboard');
console.log('===============================================');
console.log('');

// Generar JWT Secret fuerte
const jwtSecret = crypto.randomBytes(64).toString('hex');
console.log('🔑 JWT_SECRET (copiar completo):');
console.log(`JWT_SECRET=${jwtSecret}`);
console.log('');

// Generar Session Secret
const sessionSecret = crypto.randomBytes(32).toString('hex');
console.log('🎫 SESSION_SECRET (opcional):');
console.log(`SESSION_SECRET=${sessionSecret}`);
console.log('');

// Configuración de base
console.log('🎯 CONFIGURACIÓN BASE:');
console.log('NODE_ENV=production');
console.log('PORT=3001');
console.log('TZ=UTC');
console.log('');

// Plantilla de base de datos
console.log('🗄️  BASE DE DATOS (completar con tus datos):');
console.log('DB_HOST=<tu-host-mysql>');
console.log('DB_PORT=3306');
console.log('DB_NAME=world_talents');
console.log('DB_USER=<tu-usuario>');
console.log('DB_PASSWORD=<tu-password>');
console.log('');

// Plantilla de Google OAuth
console.log('🌐 GOOGLE OAUTH (completar con tus datos):');
console.log('GOOGLE_CLIENT_ID=<tu-client-id>');
console.log('GOOGLE_CLIENT_SECRET=<tu-client-secret>');
console.log('GOOGLE_REDIRECT_URI=https://tu-app.onrender.com/api/auth/google/callback');
console.log('');

// Frontend
console.log('🎨 FRONTEND (completar con tu URL):');
console.log('FRONTEND_URL=https://tu-frontend.onrender.com');
console.log('');

console.log('===============================================');
console.log('✅ Configuración generada exitosamente!');
console.log('');
console.log('📝 PRÓXIMOS PASOS:');
console.log('1. Copiar variables a Render Dashboard');
console.log('2. Reemplazar <valores> con datos reales');
console.log('3. Configurar Google OAuth redirect URI');
console.log('4. Hacer deploy de la imagen Docker');
console.log('');
console.log('🔒 IMPORTANTE: Nunca compartir JWT_SECRET');
console.log('===============================================');
