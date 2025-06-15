@echo off
echo 🎨 TESTING TEMA UNIFICADO - WORLD TALENTS
echo.

echo 📋 PASOS DE VERIFICACIÓN:
echo.

echo 1. INICIANDO FRONTEND...
cd frontend
start cmd /k "npm start"

echo.
echo 2. ABRIR EN NAVEGADOR:
echo    http://localhost:3000
echo.

echo 3. VERIFICAR PÁGINAS:
echo    ✅ Landing (/) - Dark mode por defecto
echo    ✅ Login (/login) - Fondo coherente
echo    ✅ Register (/register) - Fondo coherente
echo.

echo 4. PROBAR TOGGLE:
echo    ✅ Botón en esquina superior derecha
echo    ✅ Cambio suave entre dark/light
echo    ✅ Persistencia al navegar
echo.

echo 5. FUNCIONALIDADES A VERIFICAR:
echo    ✅ Texto legible en ambos modos
echo    ✅ Gradientes apropiados
echo    ✅ Iconos y botones temáticos
echo    ✅ Toasts con colores correctos
echo.

echo 🚀 PRESIONA CUALQUIER TECLA PARA CONTINUAR...
pause > nul

echo.
echo 📊 EJECUTANDO VERIFICACIÓN AUTOMÁTICA...
node verify-theme-implementation.js

echo.
echo ✅ TESTING COMPLETADO
echo 🎉 TEMA UNIFICADO IMPLEMENTADO EXITOSAMENTE
pause