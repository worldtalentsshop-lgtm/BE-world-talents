#!/usr/bin/env node

/**
 * 🔍 PRUEBA DE CONEXIÓN A BASE DE DATOS EXTERNA
 * Verifica conectividad antes del deploy
 */

// ⚡ CARGA DE VARIABLES DE ENTORNO
const path = require('path');
const fs = require('fs');

// Cargar .env primero (configuración base)
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Cargar configuración local si existe
const envLocalPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
}

const mysql = require('mysql2/promise');

console.log('🔍 === PRUEBA DE CONEXIÓN A BASE DE DATOS EXTERNA ===');
console.log('📅 Timestamp:', new Date().toISOString());
console.log('======================================================');

// Verificar variables requeridas
const requiredVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.log('❌ Variables de entorno faltantes:');
  missingVars.forEach(varName => {
    console.log(`   - ${varName}`);
  });
  console.log('');
  console.log('📝 Configurar variables en .env.local o variables de sistema');
  process.exit(1);
}

// Mostrar configuración (sin passwords)
console.log('🔧 CONFIGURACIÓN DE CONEXIÓN:');
console.log('Host:', process.env.DB_HOST);
console.log('Puerto:', process.env.DB_PORT || 3306);
console.log('Base de datos:', process.env.DB_NAME);
console.log('Usuario:', process.env.DB_USER);
console.log('SSL:', process.env.DB_SSL !== 'false' ? 'Habilitado' : 'Deshabilitado');
console.log('');

// Configuración de conexión
const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
};

// Configurar SSL si es necesario
if (process.env.DB_SSL !== 'false') {
  dbConfig.ssl = {
    rejectUnauthorized: false
  };
}

async function testConnection() {
  let connection;
  
  try {
    console.log('🔄 Intentando conectar a la base de datos...');
    
    // Crear conexión
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conexión establecida exitosamente!');
    
    // Probar query básico
    console.log('🔄 Probando query básico...');
    const [rows] = await connection.execute('SELECT 1 as test, NOW() as timestamp');
    console.log('✅ Query ejecutado exitosamente:', rows[0]);
    
    // Verificar base de datos
    console.log('🔄 Verificando base de datos...');
    const [databases] = await connection.execute('SHOW DATABASES');
    const dbExists = databases.some(db => Object.values(db)[0] === process.env.DB_NAME);
    console.log('✅ Base de datos existe:', dbExists ? 'SÍ' : 'NO');
    
    if (!dbExists) {
      console.log('⚠️  La base de datos no existe, pero la conexión funciona');
      console.log('   Esto es normal si aún no has creado las tablas');
    }
    
    // Probar permisos
    console.log('🔄 Probando permisos...');
    try {
      await connection.execute('SHOW TABLES');
      console.log('✅ Permisos de lectura: OK');
    } catch (error) {
      console.log('⚠️  Error en permisos de lectura:', error.message);
    }
    
    console.log('');
    console.log('🎉 ¡CONEXIÓN EXITOSA!');
    console.log('✅ Tu base de datos externa está configurada correctamente');
    console.log('✅ Puedes proceder con el deploy en Render');
    
  } catch (error) {
    console.log('');
    console.log('❌ ERROR DE CONEXIÓN:');
    console.log('Código:', error.code || 'UNKNOWN');
    console.log('Mensaje:', error.message);
    console.log('');
    
    // Sugerencias basadas en el error
    if (error.code === 'ENOTFOUND') {
      console.log('🔧 POSIBLES SOLUCIONES:');
      console.log('- Verificar que DB_HOST sea correcto');
      console.log('- Verificar conectividad a internet');
      console.log('- El host de la base de datos podría estar mal escrito');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('🔧 POSIBLES SOLUCIONES:');
      console.log('- Verificar que DB_PORT sea correcto (normalmente 3306)');
      console.log('- El servidor de base de datos podría estar apagado');
      console.log('- Firewall podría estar bloqueando la conexión');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('🔧 POSIBLES SOLUCIONES:');
      console.log('- Verificar DB_USER y DB_PASSWORD');
      console.log('- El usuario podría no tener permisos');
      console.log('- Verificar que las credenciales sean para la base de datos correcta');
    } else if (error.message.includes('SSL')) {
      console.log('🔧 POSIBLES SOLUCIONES:');
      console.log('- Tu base de datos requiere SSL');
      console.log('- Configurar DB_SSL=true');
      console.log('- Verificar certificados SSL');
    }
    
    console.log('');
    console.log('📝 VERIFICAR:');
    console.log('1. Credenciales en .env.local');
    console.log('2. Conectividad de red');
    console.log('3. Configuración del proveedor de base de datos');
    
    process.exit(1);
    
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔒 Conexión cerrada');
    }
  }
}

// Ejecutar prueba
testConnection();
