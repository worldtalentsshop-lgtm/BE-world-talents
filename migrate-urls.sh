#!/bin/bash
# Script para migrar URLs hardcodeadas a usar configuración centralizada

echo "🔄 Iniciando migración de URLs a configuración centralizada..."

# Función para reemplazar en un archivo
replace_in_file() {
    local file=$1
    local search=$2
    local replace=$3
    
    if [[ -f "$file" ]]; then
        sed -i "s|$search|$replace|g" "$file"
        echo "✅ Actualizado: $file"
    fi
}

# Directorio base
BASE_DIR="C:/Users/c-est/Desktop/world-talents/frontend/src"

# Reemplazos comunes
echo "📝 Aplicando reemplazos de URLs..."

# URLs de API principales
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/api/admin/templates|${API_ENDPOINTS.TEMPLATES}|g' {} \;
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/api/admin/templates/device|${API_ENDPOINTS.TEMPLATES_DEVICE}|g' {} \;
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/api/auth/countries|${API_ENDPOINTS.AUTH_COUNTRIES}|g' {} \;
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/api/notifications|${API_ENDPOINTS.NOTIFICATIONS}|g' {} \;
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/api/pensation/link|${API_ENDPOINTS.PENSATION_LINK}|g' {} \;
find "$BASE_DIR" -name "*.js" -type f -exec sed -i 's|http://localhost:3001/nfc/api|${API_ENDPOINTS.NFC_API}|g' {} \;

echo "✅ Migración completada!"
echo "📋 Archivos que necesitan revisión manual:"
echo "  - PensationPageSimple.js"
echo "  - NotificationsPage.js" 
echo "  - CleanPensationSetupPage.js"
echo "  - NotificationContext.js"
echo ""
echo "🔧 Siguiente paso: Reiniciar el frontend para aplicar cambios"
echo "   docker-compose restart frontend"
