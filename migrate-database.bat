@echo off
echo 🔄 WORLD TALENTS - MIGRACIÓN Y LIMPIEZA DE BASE DE DATOS
echo ========================================================
echo.

echo Este script:
echo 1. Eliminará tablas duplicadas de Sequelize
echo 2. Conservará datos existentes en tablas correctas
echo 3. Aplicará la nueva configuración de modelos
echo.

set /p continue="¿Continuar con la migración? (S/N): "
if /i not "%continue%"=="S" (
    echo Operación cancelada.
    exit /b 0
)

echo.
echo 🗄️  Aplicando limpieza de base de datos...

REM Ejecutar script SQL de limpieza
docker exec -i world_talents_db mysql -u worldtalents -ppassword world_talents < database\cleanup-duplicates.sql

if %ERRORLEVEL% neq 0 (
    echo ❌ Error al aplicar limpieza de base de datos
    pause
    exit /b 1
)

echo ✅ Limpieza de base de datos completada
echo.

echo 🔄 Reiniciando backend para aplicar cambios en modelos...
docker-compose restart backend

if %ERRORLEVEL% neq 0 (
    echo ❌ Error al reiniciar backend
    pause
    exit /b 1
)

echo.
echo ✅ MIGRACIÓN COMPLETADA EXITOSAMENTE
echo ========================================================
echo.
echo 📊 Verificando estado de la base de datos...
docker exec world_talents_db mysql -u worldtalents -ppassword -e "USE world_talents; SHOW TABLES;"

echo.
echo 🎯 La base de datos ahora tiene solo las tablas correctas:
echo   • users
echo   • profiles  
echo   • events
echo   • contacts
echo   • event_attendees
echo   • pensation_interactions
echo   • notifications
echo.

pause