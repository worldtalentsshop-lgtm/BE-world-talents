@echo off
echo 🔍 Verificando configuración CORS...
echo.

REM Verificar archivos de configuración
echo 🌐 CONFIGURACION FRONTEND:
if exist ".env.production" (
    echo ✅ .env.production encontrado:
    findstr "REACT_APP_API" .env.production
) else (
    echo ❌ .env.production NO encontrado
)
echo.

if exist ".env.development" (
    echo ✅ .env.development encontrado:
    findstr "REACT_APP_API" .env.development
) else (
    echo ❌ .env.development NO encontrado
)
echo.

REM Mostrar URLs importantes
echo 🔗 URLS IMPORTANTES:
echo.
echo Frontend (Netlify):
echo    REACT_APP_API_URL debe apuntar a tu backend en Render
echo    Ejemplo: https://tu-backend.onrender.com/api
echo.
echo Backend (Render):
echo    FRONTEND_URL debe apuntar a tu frontend en Netlify
echo    Ejemplo: https://tu-app.netlify.app
echo.

echo 🔧 VERIFICAR EN RENDER (Backend):
echo Las siguientes variables deben estar configuradas:
echo.
echo 📋 Variables requeridas:
echo    FRONTEND_URL=https://TU-NETLIFY-URL.netlify.app
echo    NODE_ENV=production
echo    JWT_SECRET=tu-jwt-secret
echo    DB_HOST=tu-host-de-base-de-datos
echo.

echo 📝 CHECKLIST:
echo.
echo Frontend (Netlify):
echo    [ ] Variables de entorno configuradas
echo    [ ] Deploy exitoso
echo    [ ] _redirects archivo presente
echo.
echo Backend (Render):
echo    [ ] FRONTEND_URL apunta a Netlify
echo    [ ] Deploy exitoso
echo    [ ] Logs sin errores CORS
echo.

echo 🧪 TEST DE CONEXIÓN:
echo.
echo Prueba esto en DevTools de tu frontend deployed:
echo fetch('https://tu-backend.onrender.com/health')
echo   .then(r =^> r.json())
echo   .then(console.log)
echo.

echo 🚨 Si ves errores CORS:
echo 1. Ve a Render Dashboard
echo 2. Busca tu servicio de backend
echo 3. Click en "Environment"
echo 4. Actualiza FRONTEND_URL con tu URL de Netlify
echo 5. Click "Manual Deploy" -^> "Deploy latest commit"
echo 6. Revisa los logs para confirmar
echo.

echo 📱 URLs de ejemplo:
echo Frontend: https://amazing-app-123456.netlify.app
echo Backend:  https://world-talents-backend.onrender.com
echo.

echo ✨ ¡Verificación completada!
echo.
pause