const axios = require('axios');

// Test the NFC endpoint with your device ID
async function testNfcEndpoint() {
  const deviceId = 'V1-2913488DCC7E';
  const baseUrl = 'http://localhost:3001';
  
  console.log(`🧪 Testing NFC endpoint for device: ${deviceId}`);
  console.log(`📡 URL: ${baseUrl}/nfc/api/${deviceId}`);
  console.log('');
  
  try {
    const response = await axios.get(`${baseUrl}/nfc/api/${deviceId}`);
    
    console.log('✅ SUCCESS!');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.log('❌ ERROR!');
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Response:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Error:', error.message);
    }
  }
}

// Test the validation function separately
function testValidation() {
  const deviceId = 'V1-2913488DCC7E';
  
  console.log('\n🔍 Testing validation logic...');
  
  // Basic format check (mimicking the new regex)
  const formatRegex = /^[A-Z0-9]+-[A-F0-9]+$/i;
  const minLength = 5;
  const maxLength = 50;
  
  const isValid = formatRegex.test(deviceId) && 
                  deviceId.length >= minLength && 
                  deviceId.length <= maxLength;
  
  console.log(`Device ID: ${deviceId}`);
  console.log(`Regex test: ${formatRegex.test(deviceId)}`);
  console.log(`Length test: ${deviceId.length} (${minLength}-${maxLength})`);
  console.log(`Overall valid: ${isValid}`);
}

// Run tests
testValidation();
testNfcEndpoint();
