// Test script para verificar templates API
const testTemplatesAPI = async () => {
  try {
    console.log('🧪 Testing Templates API...');
    
    // Test 1: Check backend health
    const healthResponse = await fetch('http://localhost:3001/health');
    console.log('✅ Backend health:', healthResponse.status);
    
    // Test 2: Check templates endpoint (sin auth para ver el error)
    const templatesResponse = await fetch('http://localhost:3001/api/admin/templates');
    console.log('📊 Templates endpoint status:', templatesResponse.status);
    
    if (templatesResponse.status === 401) {
      console.log('✅ Endpoint exists but requires authentication (expected)');
    } else if (templatesResponse.status === 404) {
      console.log('❌ Endpoint not found - routing issue');
    } else {
      console.log('ℹ️ Unexpected status:', templatesResponse.status);
    }
    
    // Test 3: Check if route is registered
    console.log('Route should be: GET /api/admin/templates');
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
};

testTemplatesAPI();