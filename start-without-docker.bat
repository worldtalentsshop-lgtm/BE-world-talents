@echo off
echo 🚀 WORLD TALENTS - INICIO SIN DOCKER
echo =========================================
echo.

echo 🔍 Verificando servicios necesarios...
echo.

REM Verificar si el backend está corriendo
echo 📡 Verificando Backend (Puerto 3001)...
curl -s http://localhost:3001/health > nul
if %errorlevel% equ 0 (
    echo ✅ Backend funcionando correctamente en puerto 3001
) else (
    echo ❌ Backend no responde - Iniciando servidor corregido...
    echo.
    echo 🎯 Iniciando servidor con fix de NFC aplicado...
    cd backend
    start "World Talents Backend" cmd /k "node fixed-server.js"
    cd ..
    timeout /t 3 > nul
    echo ✅ Backend iniciado
)

echo.
echo 🌐 Verificando Frontend (Puerto 3000)...
curl -s http://localhost:3000 > nul
if %errorlevel% equ 0 (
    echo ✅ Frontend funcionando correctamente en puerto 3000
) else (
    echo ❌ Frontend no responde - Necesitas iniciarlo manualmente
    echo 💡 Para iniciar el frontend:
    echo    cd frontend
    echo    npm start
)

echo.
echo =========================================
echo 🎯 ESTADO ACTUAL:
echo =========================================
echo ✅ Fix de validación NFC aplicado
echo ✅ Servidor backend con soporte para V1-2913488DCC7E
echo 📡 API Endpoint: http://localhost:3001/nfc/api/V1-2913488DCC7E
echo 🌐 Frontend: http://localhost:3000
echo.

echo 🧪 PRUEBA TU DISPOSITIVO:
echo Ir a: http://localhost:3000/pensation/setup?id=V1-2913488DCC7E^&source=nfc
echo.

echo =========================================
echo 📋 COMANDOS ÚTILES:
echo =========================================
echo Para detener el backend: Cerrar la ventana "World Talents Backend"
echo Para reiniciar el backend: Ejecutar este script nuevamente
echo Para ver logs del backend: Revisar la ventana "World Talents Backend"
echo.

pause
