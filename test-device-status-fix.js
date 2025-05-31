✅ Tests pasados: ${passedTests}/${totalTests}`, passedTests === totalTests ? 'green' : 'red');
  
  if (passedTests === totalTests) {
    log('🎉 TODOS LOS TESTS PASARON - Fix implementado correctamente!', 'green');
  } else {
    log('⚠️  Algunos tests fallaron - revisar implementación', 'yellow');
  }
  
  log('\n📋 CASOS ADICIONALES PARA PROBAR MANUALMENTE:', 'yellow');
  log('1. Panel de admin: Deshabilitar dispositivo con usuario asignado', 'yellow');
  log('2. Panel de admin: Habilitar dispositivo con usuario asignado', 'yellow');
  log('3. Escanear dispositivo deshabilitado con NFC', 'yellow');
  log('4. Verificar que dispositivos deshabilitados no muestren perfil de usuario', 'yellow');
}

// Ejecutar tests
runTests().catch(console.error);
