@echo off
echo.
echo 🎯 IMPLEMENTAR URL DE FRONTEND EN ANALYTICS
echo ============================================
echo.
echo ✅ Objetivo: Agregar columna "deviceUrl" en exports CSV de admin
echo ✅ Resultado: Links directos como https://tu-frontend.com/nfc/PEN123
echo.
echo 📁 ARCHIVOS A MODIFICAR:
echo.
echo 1. src/controllers/nfcAdminController.js
echo    - Agregar importación de config
echo    - Agregar función buildFrontendDeviceUrl
echo    - Modificar csvData en exportDetailedAnalytics (línea ~662)
echo.
echo 2. src/controllers/batchTemplateController.js  
echo    - Agregar importación de config
echo    - Agregar función buildFrontendDeviceUrl
echo    - Modificar csvData en exportDevicesToCSV (línea ~517)
echo.
echo 📋 INSTRUCCIONES DETALLADAS:
echo.
echo 1. Revisar: NFCAdminController_Changes.js
echo 2. Revisar: BatchTemplateController_Changes.js
echo 3. Aplicar cambios según las instrucciones
echo 4. Restart del backend
echo 5. Probar con admin/super admin
echo.
echo 📊 ENDPOINTS AFECTADOS:
echo.
echo - GET /api/admin/nfc/analytics/export?format=csv (super admin)
echo - GET /api/admin/nfc/devices/export/csv (admin + super admin)
echo.
echo 🧪 TESTING:
echo.
echo 1. Login como admin o super admin
echo 2. Ir a panel de administración NFC
echo 3. Exportar dispositivos o analytics
echo 4. Verificar columna "deviceUrl" en CSV
echo 5. Verificar que URLs sean correctas
echo.
echo ✨ RESULTADO ESPERADO:
echo.
echo CSV incluirá una nueva columna "deviceUrl" con enlaces como:
echo https://tu-netlify-app.netlify.app/nfc/PEN123
echo.
echo Los admins podrán hacer click directo para ver dispositivos!
echo.
echo 📝 ARCHIVOS DE REFERENCIA CREADOS:
echo.
dir /b *Changes.js 2>nul
dir /b FRONTEND_URL_ANALYTICS_IMPLEMENTATION.md 2>nul
dir /b test-frontend-url-function.js 2>nul
echo.
echo 🚀 ¡Listos para implementar!
echo.
pause