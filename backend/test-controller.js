// Debug - test if the controller exports are working
const batchTemplateController = require('./src/controllers/batchTemplateController');

console.log('Testing controller exports:');
console.log('createTemplate:', typeof batchTemplateController.createTemplate);
console.log('getAllTemplates:', typeof batchTemplateController.getAllTemplates);
console.log('getTemplateById:', typeof batchTemplateController.getTemplateById);
console.log('updateTemplate:', typeof batchTemplateController.updateTemplate);
console.log('deleteTemplate:', typeof batchTemplateController.deleteTemplate);
console.log('getTemplateForDevice:', typeof batchTemplateController.getTemplateForDevice);
console.log('getTemplateStats:', typeof batchTemplateController.getTemplateStats);

console.log('\nController exports:', Object.keys(batchTemplateController));