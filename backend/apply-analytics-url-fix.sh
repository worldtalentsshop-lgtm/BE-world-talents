#!/bin/bash

# 🔧 Script para aplicar cambios de URL de Frontend en Analytics
# Este script modifica los controladores para agregar la columna de URL

echo "🔧 Aplicando cambios para agregar URL del frontend en analytics..."

# Backup de archivos originales
cp src/controllers/nfcAdminController.js src/controllers/nfcAdminController.js.backup
cp src/controllers/batchTemplateController.js src/controllers/batchTemplateController.js.backup

echo "✅ Backups creados"

# 1. Agregar importación de config en nfcAdminController.js
sed -i '/const DeviceNotificationService/a const config = require('\''../config/config'\''); // Para acceder a FRONTEND_URL' src/controllers/nfcAdminController.js

# 2. Agregar función helper en nfcAdminController.js
sed -i '/const DeviceNotificationService/a \\n// Helper para construir la URL del frontend para analytics\nconst buildFrontendDeviceUrl = (deviceId) => {\n  const frontendUrl = process.env.FRONTEND_URL ||\n                     (config.cors && config.cors.origin && config.cors.origin[0]) ||\n                     '\''http://localhost:3000'\'';\n  const cleanUrl = frontendUrl.replace(/\\/$/, '\''\'');\n  return `${cleanUrl}/nfc/${deviceId}`;\n};' src/controllers/nfcAdminController.js

echo "✅ Modificaciones aplicadas a nfcAdminController.js"

# 3. Hacer lo mismo para batchTemplateController.js
sed -i '/const logger/a const config = require('\''../config/config'\''); // Para acceder a FRONTEND_URL' src/controllers/batchTemplateController.js

sed -i '/const logger/a \\n// Helper para construir la URL del frontend para analytics\nconst buildFrontendDeviceUrl = (deviceId) => {\n  const frontendUrl = process.env.FRONTEND_URL ||\n                     (config.cors && config.cors.origin && config.cors.origin[0]) ||\n                     '\''http://localhost:3000'\'';\n  const cleanUrl = frontendUrl.replace(/\\/$/, '\''\'');\n  return `${cleanUrl}/nfc/${deviceId}`;\n};' src/controllers/batchTemplateController.js

echo "✅ Modificaciones aplicadas a batchTemplateController.js"

echo ""
echo "⚠️  SIGUIENTE PASO MANUAL:"
echo "Necesitas agregar manualmente la columna 'deviceUrl' en los objetos csvData:"
echo ""
echo "1. En nfcAdminController.js, línea ~662:"
echo "   deviceUrl: buildFrontendDeviceUrl(device.deviceId),"
echo ""
echo "2. En batchTemplateController.js, línea ~517:"
echo "   deviceUrl: buildFrontendDeviceUrl(device.deviceId),"
echo ""
echo "💾 Los archivos originales están guardados como .backup"