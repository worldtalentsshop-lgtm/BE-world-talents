@echo off
echo 🧹 WORLD TALENTS - LIMPIEZA DE ARCHIVOS RESIDUALES
echo ====================================================
echo.

echo ⚠️  IMPORTANTE: Este script eliminará archivos de testing y debug.
echo Asegúrate de hacer backup si hay algo importante.
echo.
set /p continue="¿Continuar con la limpieza? (S/N): "
if /i not "%continue%"=="S" (
    echo Operación cancelada.
    exit /b 0
)

echo.
echo 🗑️  Eliminando archivos de testing y debug...

REM Archivos de testing
if exist "test-integration.js" del "test-integration.js" && echo ✅ test-integration.js eliminado
if exist "test-integration.sh" del "test-integration.sh" && echo ✅ test-integration.sh eliminado
if exist "test-mysql-connection.bat" del "test-mysql-connection.bat" && echo ✅ test-mysql-connection.bat eliminado
if exist "test-new-features.bat" del "test-new-features.bat" && echo ✅ test-new-features.bat eliminado
if exist "test-notification.js" del "test-notification.js" && echo ✅ test-notification.js eliminado
if exist "test-pensation-flow.bat" del "test-pensation-flow.bat" && echo ✅ test-pensation-flow.bat eliminado
if exist "test-profile-logic.bat" del "test-profile-logic.bat" && echo ✅ test-profile-logic.bat eliminado
if exist "test-profile-picture.bat" del "test-profile-picture.bat" && echo ✅ test-profile-picture.bat eliminado
if exist "test-profile-picture.sh" del "test-profile-picture.sh" && echo ✅ test-profile-picture.sh eliminado
if exist "test-profile-update.bat" del "test-profile-update.bat" && echo ✅ test-profile-update.bat eliminado
if exist "test.jpg" del "test.jpg" && echo ✅ test.jpg eliminado

REM Archivos de debug
if exist "auth-debug.js" del "auth-debug.js" && echo ✅ auth-debug.js eliminado
if exist "debug-notifications.js" del "debug-notifications.js" && echo ✅ debug-notifications.js eliminado
if exist "force-clear-auth.js" del "force-clear-auth.js" && echo ✅ force-clear-auth.js eliminado

REM Archivos HTML de prueba
if exist "create-notifications.html" del "create-notifications.html" && echo ✅ create-notifications.html eliminado

REM Scripts BAT de desarrollo manual
if exist "create-user-with-device.bat" del "create-user-with-device.bat" && echo ✅ create-user-with-device.bat eliminado
if exist "link-device-manual.bat" del "link-device-manual.bat" && echo ✅ link-device-manual.bat eliminado
if exist "quick-link-device.bat" del "quick-link-device.bat" && echo ✅ quick-link-device.bat eliminado
if exist "VERIFICAR_RESTAURACION.bat" del "VERIFICAR_RESTAURACION.bat" && echo ✅ VERIFICAR_RESTAURACION.bat eliminado

REM Archivos de validación/reporte temporales
if exist "VALIDATION_REPORT.md" del "VALIDATION_REPORT.md" && echo ✅ VALIDATION_REPORT.md eliminado
if exist "GITIGNORE_STRATEGY.md" del "GITIGNORE_STRATEGY.md" && echo ✅ GITIGNORE_STRATEGY.md eliminado

echo.
echo 🗂️  Limpiando directorios...

REM Eliminar directorio tests si existe (pero conservar tests del backend)
if exist "tests" (
    rmdir /s /q "tests" 2>nul && echo ✅ Directorio tests/ eliminado
)

REM Eliminar directorio docker si está vacío o solo tiene archivos residuales  
if exist "docker" (
    echo ⚠️  Revisando directorio docker/ - no se eliminará automáticamente
    dir docker
)

echo.
echo ✅ LIMPIEZA COMPLETADA
echo ====================================================
echo.
echo 📋 Archivos conservados (importantes para el proyecto):
echo   • README.md
echo   • docker-compose.yml
echo   • PENSATION_NFC_SETUP.md
echo   • PROFILE_PICTURE_UPLOAD.md
echo   • ESTADO_FINAL_APLICACION.bat
echo   • RESUMEN_FINAL_PROYECTO.bat
echo   • phpmyadmin-addition.yml
echo   • backend/ (completo)
echo   • frontend/ (completo)
echo   • database/
echo   • .git/
echo.

pause