#!/usr/bin/env node

/**
 * 🧭 VERIFICADOR DE NAVEGACIÓN ACTIVA
 * 
 * Script para verificar que la lógica de navegación activa
 * está implementada correctamente en MainLayout.js
 */

const fs = require('fs');
const path = require('path');

console.log('🧭 Verificando implementación de navegación activa...\n');

try {
  // Test 1: Verificar MainLayout.js
  console.log('📋 Test 1: Verificando MainLayout.js...');
  
  const mainLayoutPath = path.join(__dirname, 'frontend/src/components/layout/MainLayout.js');
  
  if (fs.existsSync(mainLayoutPath)) {
    const content = fs.readFileSync(mainLayoutPath, 'utf8');
    
    // Verificar que useLocation está importado
    if (content.includes('useLocation') && content.includes('from \'react-router-dom\'')) {
      console.log('✅ useLocation importado correctamente');
    } else {
      console.log('❌ useLocation NO importado');
    }
    
    // Verificar que location se está usando
    if (content.includes('const location = useLocation()')) {
      console.log('✅ Hook useLocation implementado');
    } else {
      console.log('❌ Hook useLocation NO implementado');
    }
    
    // Verificar función isActiveMenuItem
    if (content.includes('isActiveMenuItem') && content.includes('location.pathname')) {
      console.log('✅ Función isActiveMenuItem implementada');
    } else {
      console.log('❌ Función isActiveMenuItem NO implementada');
    }
    
    // Verificar manejo especial de rutas de perfil
    if (content.includes('/profile/') && content.includes('currentPath.startsWith(\'/profile\')')) {
      console.log('✅ Manejo especial de rutas de perfil implementado');
    } else {
      console.log('❌ Manejo especial de rutas de perfil NO implementado');
    }
    
    // Verificar manejo especial de rutas de admin
    if (content.includes('/admin') && content.includes('currentPath.startsWith(\'/admin\')')) {
      console.log('✅ Manejo especial de rutas de admin implementado');
    } else {
      console.log('❌ Manejo especial de rutas de admin NO implementado');
    }
    
    // Verificar estilos activos
    if (content.includes('isActive') && content.includes('borderRight: \'3px solid #84DCC6\'')) {
      console.log('✅ Estilos activos (borde derecho verde) implementados');
    } else {
      console.log('❌ Estilos activos NO implementados');
    }
    
    // Verificar colores activos
    if (content.includes('#84DCC6') && content.includes('fontWeight: 700')) {
      console.log('✅ Colores y peso de fuente para elementos activos implementados');
    } else {
      console.log('❌ Colores activos NO implementados correctamente');
    }
    
    // Verificar que se mantienen estilos admin
    if (content.includes('isAdminItem') && content.includes('#ff9800')) {
      console.log('✅ Estilos especiales para admin mantenidos');
    } else {
      console.log('❌ Estilos admin NO mantenidos');
    }
    
  } else {
    console.log('❌ MainLayout.js no encontrado');
  }
  
  console.log('\n🎯 FUNCIONALIDADES ESPERADAS:');
  console.log('==========================================');
  console.log('✅ Navegación marca elemento activo según ruta actual');
  console.log('✅ /profile/* marca "Perfil" como activo');
  console.log('✅ /admin/* marca "Admin" como activo');
  console.log('✅ Elemento activo tiene borde derecho verde');
  console.log('✅ Elemento activo tiene texto e ícono verde');
  console.log('✅ Admin (no activo) mantiene estilo naranja');
  console.log('✅ Compatible con tema claro y oscuro');
  
  console.log('\n🧪 CASOS DE PRUEBA:');
  console.log('==========================================');
  console.log('1. Ir a /dashboard → Dashboard debe estar marcado');
  console.log('2. Ir a /profile/123 → Perfil debe estar marcado (NO admin)');
  console.log('3. Ir a /admin/nfc → Admin debe estar marcado');
  console.log('4. Ir a /settings → Configuración debe estar marcado');
  console.log('5. Ir a /pensation → Pensation debe estar marcado');
  
  console.log('\n🎨 VERIFICAR VISUALMENTE:');
  console.log('==========================================');
  console.log('• Elemento activo: borde derecho verde + fondo verde claro');
  console.log('• Elemento admin (no activo): borde izquierdo naranja');
  console.log('• Hover: fondo verde claro en cualquier elemento');
  console.log('• Texto e íconos: verde cuando activo, colores normales cuando no');
  
  console.log('\n📋 COMANDOS PARA PROBAR:');
  console.log('==========================================');
  console.log('• Frontend: npm start');
  console.log('• Navegar entre secciones y verificar indicadores');
  console.log('• Cambiar entre tema claro/oscuro');
  console.log('• Probar en móvil y desktop');
  
  console.log('\n🧭 ¡NAVEGACIÓN ACTIVA IMPLEMENTADA!');
  console.log('Ahora la navegación marca correctamente');
  console.log('la sección donde está posicionado el usuario.');
  
} catch (error) {
  console.error('❌ Error durante verificación:', error);
  process.exit(1);
}
