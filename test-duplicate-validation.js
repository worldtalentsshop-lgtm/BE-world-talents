const axios = require('axios');

// Configuración del servidor de prueba
const BASE_URL = 'http://localhost:3001';

// Datos de prueba
const testUsers = [
    {
        email: 'test@duplicatecheck.com',
        password: 'password123',
        firstName: 'Usuario',
        lastName: 'Original',
        phoneNumber: '+1234567890'
    },
    {
        email: 'test@duplicatecheck.com', // Email duplicado
        password: 'otherpassword456',
        firstName: 'Usuario',
        lastName: 'Duplicado',
        phoneNumber: '+9876543210'
    },
    {
        email: 'different@email.com',
        password: 'password789',
        firstName: 'Usuario',
        lastName: 'ConTelefonoDuplicado',
        phoneNumber: '+1234567890' // Teléfono duplicado
    }
];

async function testDuplicateValidation() {
    console.log('🧪 INICIANDO PRUEBAS DE VALIDACIÓN DE DUPLICADOS\n');
    
    try {
        // Test 1: Registrar usuario original
        console.log('📝 Test 1: Registrando usuario original...');
        const response1 = await axios.post(`${BASE_URL}/api/auth/register`, testUsers[0]);
        console.log('✅ Usuario original registrado exitosamente');
        console.log(`   ID: ${response1.data.data.user.id}`);
        console.log(`   Email: ${response1.data.data.user.email}`);
        console.log(`   Teléfono: ${response1.data.data.user.phoneNumber}\n`);
        
        // Test 2: Intentar registrar con email duplicado
        console.log('📝 Test 2: Intentando registrar con email duplicado...');
        try {
            const response2 = await axios.post(`${BASE_URL}/api/auth/register`, testUsers[1]);
            console.log('❌ ERROR: Se permitió registro con email duplicado');
            console.log(response2.data);
        } catch (error) {
            if (error.response) {
                console.log('✅ Email duplicado rechazado correctamente');
                console.log(`   Status: ${error.response.status}`);
                console.log(`   Error: ${error.response.data.error}`);
            } else {
                console.log('❌ Error inesperado:', error.message);
            }
        }
        console.log('');
        
        // Test 3: Intentar registrar con teléfono duplicado
        console.log('📝 Test 3: Intentando registrar con teléfono duplicado...');
        try {
            const response3 = await axios.post(`${BASE_URL}/api/auth/register`, testUsers[2]);
            console.log('⚠️  AVISO: Se permitió registro con teléfono duplicado');
            console.log(`   ID: ${response3.data.data.user.id}`);
            console.log(`   Email: ${response3.data.data.user.email}`);
            console.log(`   Teléfono: ${response3.data.data.user.phoneNumber}`);
            console.log('   → El sistema NO valida teléfonos duplicados');
        } catch (error) {
            if (error.response) {
                console.log('✅ Teléfono duplicado rechazado correctamente');
                console.log(`   Status: ${error.response.status}`);
                console.log(`   Error: ${error.response.data.error}`);
            } else {
                console.log('❌ Error inesperado:', error.message);
            }
        }
        
    } catch (error) {
        console.log('❌ Error en las pruebas:', error.message);
        if (error.response) {
            console.log('   Response:', error.response.data);
        }
    }
    
    console.log('\n🏁 PRUEBAS COMPLETADAS');
}

// Función de limpieza (opcional)
async function cleanup() {
    console.log('\n🧹 Limpiando datos de prueba...');
    try {
        // Aquí podrías eliminar los usuarios de prueba si tienes un endpoint para ello
        console.log('   (Función de limpieza no implementada - eliminar manualmente si es necesario)');
    } catch (error) {
        console.log('   Error en limpieza:', error.message);
    }
}

// Ejecutar las pruebas
testDuplicateValidation()
    .then(() => {
        console.log('\n✨ Script completado');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Error fatal:', error);
        process.exit(1);
    });
