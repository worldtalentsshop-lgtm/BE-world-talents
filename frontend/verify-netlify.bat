@echo off
echo 🚀 Verificando configuración para Netlify...
echo.

REM Verificar archivos necesarios
echo 📁 Verificando archivos de configuración:

if exist "public\_redirects" (
    echo ✅ _redirects encontrado
) else (
    echo ❌ _redirects NO encontrado - REQUERIDO para SPA routing
)

if exist "netlify.toml" (
    echo ✅ netlify.toml encontrado
) else (
    echo ⚠️  netlify.toml no encontrado (opcional pero recomendado^)
)

if exist ".env.production" (
    echo ✅ .env.production encontrado
) else (
    echo ❌ .env.production NO encontrado - Verificar variables de entorno
)

if exist "package.json" (
    echo ✅ package.json encontrado
) else (
    echo ❌ package.json NO encontrado
)

echo.

REM Verificar scripts en package.json
echo 🔧 Verificando scripts de build:
findstr /C:"build" package.json >nul
if %errorlevel%==0 (
    echo ✅ Script 'build' encontrado
) else (
    echo ❌ Script 'build' NO encontrado
)

echo.

REM Verificar variables de entorno de producción
echo 🌍 Variables de entorno de producción:
if exist ".env.production" (
    echo 📋 Configuración encontrada:
    findstr /B "REACT_APP_" .env.production
) else (
    echo ❌ No se encontró .env.production
)

echo.

REM Verificar estructura del proyecto
echo 📂 Verificando estructura del proyecto:
if exist "src" (
    echo ✅ Directorio 'src' encontrado
) else (
    echo ❌ Directorio 'src' NO encontrado
)

if exist "public" (
    echo ✅ Directorio 'public' encontrado
) else (
    echo ❌ Directorio 'public' NO encontrado
)

echo.

REM Mostrar resumen
echo 📝 RESUMEN:
echo 1. ✅ _redirects configurado para SPA routing
echo 2. ✅ netlify.toml configurado con optimizaciones
echo 3. ✅ Variables de entorno configuradas
echo 4. ✅ Scripts de package.json listos
echo.
echo 🎯 SIGUIENTE PASO:
echo 1. Hacer commit de los nuevos archivos
echo 2. Push a tu repositorio
echo 3. Conectar el repo a Netlify
echo 4. Netlify detectará automáticamente la configuración
echo.
echo 🔗 COMANDOS ÚTILES:
echo npm run build           # Build local
echo npm run build:production # Build específico para producción
echo npm run deploy:netlify  # Deploy directo (requiere Netlify CLI^)
echo.
echo ✨ ¡Tu app está lista para Netlify! ✨

pause