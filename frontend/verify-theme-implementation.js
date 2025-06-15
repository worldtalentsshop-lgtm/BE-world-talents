// Script de verificación para la implementación de tema unificado
// Ejecutar desde: frontend/src/

const fs = require('fs');
const path = require('path');

console.log('🔍 VERIFICANDO IMPLEMENTACIÓN DE TEMA UNIFICADO...\n');

const checkFile = (filePath, description) => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${description}: ${filePath}`);
    return true;
  } else {
    console.log(`❌ ${description}: ${filePath} - NO ENCONTRADO`);
    return false;
  }
};

const checkContent = (filePath, searchTerm, description) => {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes(searchTerm)) {
      console.log(`✅ ${description}: Implementado en ${filePath}`);
      return true;
    } else {
      console.log(`❌ ${description}: No encontrado en ${filePath}`);
      return false;
    }
  }
  return false;
};

let allChecks = true;

console.log('📁 VERIFICANDO ARCHIVOS NUEVOS:');
allChecks &= checkFile('hooks/usePublicTheme.js', 'Hook de tema público');
allChecks &= checkFile('components/common/PublicThemeToggle.js', 'Componente toggle público');
allChecks &= checkFile('components/common/ThemeAttributeApplier.js', 'Aplicador de atributos CSS');

console.log('\n🔧 VERIFICANDO MODIFICACIONES:');
allChecks &= checkContent('components/layout/AuthLayout.js', 'useTheme', 'AuthLayout usa tema dinámico');
allChecks &= checkContent('pages/HomePage.js', 'getHeroBackground', 'HomePage usa fondos dinámicos');
allChecks &= checkContent('contexts/ThemeContext.js', 'publicThemePreference', 'ThemeContext sincroniza con localStorage');
allChecks &= checkContent('index.css', 'data-theme="dark"', 'CSS responde a atributos de tema');

console.log('\n🎨 VERIFICANDO FUNCIONALIDADES:');
allChecks &= checkContent('components/layout/AuthLayout.js', 'PublicThemeToggle', 'Toggle en AuthLayout');
allChecks &= checkContent('pages/HomePage.js', 'PublicThemeToggle', 'Toggle en HomePage');
allChecks &= checkContent('contexts/ThemeContext.js', 'ThemeAttributeApplier', 'Aplicador en ThemeContext');

if (allChecks) {
  console.log('\n🎉 IMPLEMENTACIÓN COMPLETADA EXITOSAMENTE');
  console.log('✅ Todos los archivos y funcionalidades están en su lugar');
  console.log('🚀 El sistema de tema unificado está listo para usar');
} else {
  console.log('\n⚠️  IMPLEMENTACIÓN INCOMPLETA');
  console.log('❌ Algunos archivos o funcionalidades faltan');
  console.log('🔧 Revisar los errores mostrados arriba');
}

console.log('\n📋 SIGUIENTE PASO:');
console.log('   npm start (para probar en desarrollo)');
console.log('   Verificar toggle en esquina superior derecha');
console.log('   Probar cambio de tema en páginas públicas');
