console.log('=== DEBUGGING BATCH TEMPLATE CONTROLLER ===');

try {
  const controller = require('./controllers/batchTemplateController');
  console.log('✅ Controller loaded successfully');
  console.log('Available methods:');
  Object.keys(controller).forEach(key => {
    console.log(`  - ${key}: ${typeof controller[key]}`);
  });
  
  console.log('Testing createTemplate:', controller.createTemplate);
  
} catch (error) {
  console.error('❌ Error loading controller:', error);
}