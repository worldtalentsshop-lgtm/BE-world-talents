#!/usr/bin/env node

/**
 * 🔍 DEBUG DE VARIABLES DE ENTORNO EN RUNTIME
 * Para verificar que Render esté pasando las variables correctamente
 */

console.log('🔍 === DEBUG DE VARIABLES DE ENTORNO EN RUNTIME ===');
console.log('📅 Timestamp:', new Date().toISOString());
console.log('🎯 Environment:', process.env.NODE_ENV || 'NOT_SET');
console.log('===============================================');

// Variables de aplicación
console.log('🎯 APLICACIÓN:');
console.log('NODE_ENV:', process.env.NODE_ENV || '❌ NOT_SET');
console.log('PORT:', process.env.PORT || '❌ NOT_SET');
console.log('TZ:', process.env.TZ || '❌ NOT_SET');
console.log('');

// Variables de base de datos (sin mostrar valores sensibles)
console.log('🗄️  BASE DE DATOS:');
console.log('DB_HOST:', process.env.DB_HOST ? '✅ SET' : '❌ NOT_SET');
console.log('DB_PORT:', process.env.DB_PORT || '❌ NOT_SET');
console.log('DB_NAME:', process.env.DB_NAME || '❌ NOT_SET');
console.log('DB_USER:', process.env.DB_USER ? '✅ SET' : '❌ NOT_SET');
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '✅ SET' : '❌ NOT_SET');
console.log('');

// Variables de seguridad
console.log('🔐 SEGURIDAD:');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ SET' : '❌ NOT_SET');
console.log('');

// Variables de Google OAuth
console.log('🌐 GOOGLE OAUTH:');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ SET' : '❌ NOT_SET');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? '✅ SET' : '❌ NOT_SET');
console.log('GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI || '❌ NOT_SET');
console.log('');

// Variables de frontend
console.log('🎨 FRONTEND:');
console.log('FRONTEND_URL:', process.env.FRONTEND_URL || '❌ NOT_SET');
console.log('');

// Verificar que las variables críticas estén configuradas
const criticalVars = [
    'NODE_ENV',
    'PORT', 
    'DB_HOST',
    'DB_USER',
    'DB_PASSWORD',
    'JWT_SECRET',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET'
];

console.log('🎯 VERIFICACIÓN DE VARIABLES CRÍTICAS:');
let allSet = true;
criticalVars.forEach(varName => {
    const isSet = !!process.env[varName];
    const status = isSet ? '✅' : '❌';
    console.log(`${status} ${varName}: ${isSet ? 'SET' : 'NOT_SET'}`);
    if (!isSet) allSet = false;
});

console.log('');
console.log('===============================================');
if (allSet) {
    console.log('🎉 ¡Todas las variables críticas están configuradas!');
    console.log('✅ El servidor debería iniciar correctamente');
} else {
    console.log('⚠️  Faltan variables críticas');
    console.log('❌ El servidor podría fallar al iniciar');
    console.log('📝 Verificar configuración en Render Dashboard');
}
console.log('===============================================');
