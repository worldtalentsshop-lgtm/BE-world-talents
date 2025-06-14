#!/usr/bin/env node

/**
 * 🔧 VERIFICADOR DE DEPENDENCIAS i18n
 * 
 * Verifica que todas las dependencias necesarias para i18n estén instaladas
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando dependencias i18n...\n');

try {
  // Leer package.json
  const packagePath = path.join(__dirname, 'package.json');
  const packageContent = fs.readFileSync(packagePath, 'utf8');
  const packageData = JSON.parse(packageContent);
  
  const requiredDependencies = [
    'react-i18next',
    'i18next', 
    'i18next-browser-languagedetector'
  ];
  
  console.log('📦 Verificando dependencias requeridas:');
  
  const dependencies = { ...packageData.dependencies, ...packageData.devDependencies };
  let allInstalled = true;
  
  for (const dep of requiredDependencies) {
    if (dependencies[dep]) {
      console.log(`✅ ${dep} v${dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - NO INSTALADO`);
      allInstalled = false;
    }
  }
  
  if (!allInstalled) {
    console.log('\n🛠️ Para instalar las dependencias faltantes, ejecuta:');
    console.log('npm install react-i18next i18next i18next-browser-languagedetector');
  } else {
    console.log('\n✅ Todas las dependencias están instaladas!');
  }
  
  console.log('\n📋 Comandos útiles:');
  console.log('• npm start - Iniciar servidor de desarrollo');
  console.log('• node test-i18n-implementation.js - Ejecutar pruebas');
  
} catch (error) {
  console.error('❌ Error:', error.message);
}
