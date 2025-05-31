#!/usr/bin/env node

/**
 * 🔧 TEST RÁPIDO: Verificar endpoint de estado de dispositivo
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testDeviceStatusEndpoint() {
  console.log('🔧 TESTING Device Status Endpoint');
  console.log('=' * 50);

  // Test 1: Verificar endpoint público
  try {
    console.log('\n📋 TEST 1: Endpoint público del dispositivo');
    const response = await axios.get(`${BASE_URL}/nfc/api/V1-2913488DCC7E`);
    
    console.log('✅ Status:', response.status);
    console.log('📄 Response:', JSON.stringify(response.data, null, 2));
    
    const data = response.data.data;
    console.log('\n🔍 Estado del dispositivo:');
    console.log(`   • isValid: ${data.isValid}`);
    console.log(`   • isLinked: ${data.isLinked}`);
    console.log(`   • isActive: ${data.isActive}`);
    console.log(`   • status: ${data.status}`);
    console.log(`   • user: ${data.user ? 'SÍ (DATOS EXPUESTOS)' : 'NO (PROTEGIDO)'}`);
    
    if (data.status === 'disabled' && data.user) {
      console.log('🚨 PROBLEMA: Dispositivo deshabilitado está exponiendo datos del usuario');
    } else if (data.status === 'disabled' && !data.user) {
      console.log('✅ CORRECTO: Dispositivo deshabilitado NO expone datos del usuario');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
  }

  // Test 2: Verificar que necesitas token para dashboard
  try {
    console.log('\n📋 TEST 2: Endpoint de dashboard (sin token)');
    await axios.get(`${BASE_URL}/api/dashboard/device-status`);
    console.log('❌ PROBLEMA: Endpoint no protegido');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ CORRECTO: Endpoint protegido con autenticación');
    } else {
      console.log('⚠️  Error inesperado:', error.response?.data || error.message);
    }
  }

  console.log('\n💡 PARA TESTING COMPLETO:');
  console.log('1. Login en la app y obtén un JWT token');
  console.log('2. Usa: curl -H "Authorization: Bearer TOKEN" http://localhost:3001/api/dashboard/device-status');
  console.log('3. Verifica que el frontend muestre correctamente el estado');
  
  console.log('\n🎯 VERIFICACIONES VISUALES:');
  console.log('• Dashboard: ¿Hay alerta roja si dispositivo deshabilitado?');
  console.log('• Header: ¿Badge está rojo si dispositivo deshabilitado?');
  console.log('• Pensation Page: ¿Tarjeta está roja si dispositivo deshabilitado?');
}

testDeviceStatusEndpoint().catch(console.error);
