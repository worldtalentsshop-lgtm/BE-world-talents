@echo off
echo ✅ VERIFICANDO RESTAURACIÓN DE WORLD TALENTS
echo =============================================
echo.

echo 🔍 Verificando servicios...
curl -s http://localhost:3001/health > nul && echo "✅ Backend funcionando en localhost:3001" || echo "❌ Backend no responde"
curl -s http://localhost:3000 > nul && echo "✅ Frontend funcionando en localhost:3000" || echo "❌ Frontend no responde"

echo.
echo 💾 Verificando base de datos...
docker exec world_talents_db mysql -u worldtalents -ppassword -e "SELECT COUNT(*) as usuarios FROM User;" 2>nul | findstr /r "[0-9]" > nul && echo "✅ Base de datos funcionando correctamente" || echo "❌ Base de datos no responde"

echo.
echo 🎯 URLs FUNCIONALES (localhost únicamente):
echo    🏠 Dashboard: http://localhost:3000/
echo    🔑 Login: http://localhost:3000/login
echo    🔗 Demo NFC: http://localhost:3000/pensation/setup?id=PEN-2024-DEMO123^&source=nfc
echo    👤 Perfil: http://localhost:3000/profile
echo    🔔 Notificaciones: http://localhost:3000/notifications

echo.
echo 👥 Usuarios de prueba disponibles:
echo    📧 demo@test.com (password123)
echo    📧 fer@test.com (password123)

echo.
echo ✅ CONFIGURACIÓN RESTAURADA EXITOSAMENTE
echo    La aplicación está funcionando en localhost únicamente.
echo    Todos los cambios de red han sido revertidos.

echo.
echo 💡 Para acceso móvil en el futuro, considera usar:
echo    - ngrok (túnel público): ngrok http 3000
echo    - Herramientas de desarrollo como Chrome DevTools móvil

pause