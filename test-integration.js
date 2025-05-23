// 🧪 Simple Node.js test script for World Talents
const axios = require('axios');

const BACKEND_URL = 'http://localhost:3001';
const TEST_PENSATION_ID = 'PEN-2024-TEST123';

async function testIntegration() {
    console.log('🚀 Testing World Talents Pensation Integration...\n');
    
    // Test 1: Health check
    try {
        const health = await axios.get(`${BACKEND_URL}/health`);
        console.log('✅ Backend health:', health.data.status);
    } catch (error) {
        console.log('❌ Backend health check failed');
    }
    
    // Test 2: NFC redirect
    try {
        const nfc = await axios.get(`${BACKEND_URL}/nfc/${TEST_PENSATION_ID}`, {
            maxRedirects: 0,
            validateStatus: status => status === 302
        });
        console.log('✅ NFC redirect working (302)');
    } catch (error) {
        if (error.response?.status === 302) {
            console.log('✅ NFC redirect working (302)');
        } else {
            console.log('❌ NFC redirect failed');
        }
    }
    
    // Test 3: Pensation API
    try {
        const api = await axios.get(`${BACKEND_URL}/nfc/api/${TEST_PENSATION_ID}`);
        console.log('✅ Pensation API:', api.data.success ? 'OK' : 'Failed');
    } catch (error) {
        console.log('❌ Pensation API failed');
    }
    
    console.log('\n🎉 Integration tests completed!');
}

if (require.main === module) {
    testIntegration();
}

module.exports = testIntegration;