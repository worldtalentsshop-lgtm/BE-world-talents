#!/bin/bash

# 🔍 VERIFICADOR DE CONFIGURACIÓN CORS
# Este script verifica que las URLs estén configuradas correctamente

echo "🔍 Verificando configuración CORS..."
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para verificar URL
check_url() {
    local url=$1
    local name=$2
    
    if [ ! -z "$url" ]; then
        echo -e "${GREEN}✅ $name:${NC} $url"
        
        # Verificar si la URL es accesible
        if command -v curl >/dev/null 2>&1; then
            if curl -s --head --request GET "$url" > /dev/null 2>&1; then
                echo -e "${GREEN}   └── URL accesible${NC}"
            else
                echo -e "${YELLOW}   └── ⚠️  URL no responde (puede estar desplegando)${NC}"
            fi
        fi
    else
        echo -e "${RED}❌ $name: NO CONFIGURADA${NC}"
    fi
    echo ""
}

echo "🌐 VARIABLES DE ENTORNO - FRONTEND:"
check_url "$REACT_APP_API_URL" "REACT_APP_API_URL"
check_url "$REACT_APP_API_BASE_URL" "REACT_APP_API_BASE_URL"

echo "🔧 VERIFICAR EN RENDER (Backend):"
echo -e "${BLUE}Las siguientes variables deben estar configuradas en Render:${NC}"
echo ""
echo "📋 Variables requeridas:"
echo "   FRONTEND_URL=https://TU-NETLIFY-URL.netlify.app"
echo "   NODE_ENV=production"
echo "   JWT_SECRET=tu-jwt-secret"
echo ""

echo "🔗 URLS IMPORTANTES:"
echo ""

# Leer URLs desde archivos de configuración si existen
if [ -f ".env.production" ]; then
    echo -e "${GREEN}📄 Frontend URL configurada:${NC}"
    grep "REACT_APP_API" .env.production | while read line; do
        echo "   $line"
    done
    echo ""
fi

echo "📝 CHECKLIST:"
echo ""
echo "Frontend (Netlify):"
echo "   [ ] Variables de entorno configuradas"
echo "   [ ] Deploy exitoso"
echo "   [ ] _redirects archivo presente"
echo ""
echo "Backend (Render):"
echo "   [ ] FRONTEND_URL apunta a Netlify"
echo "   [ ] Deploy exitoso"
echo "   [ ] Logs sin errores CORS"
echo ""

echo "🧪 TEST DE CONEXIÓN:"
echo ""
echo "Prueba esto en DevTools de tu frontend:"
echo -e "${BLUE}fetch('${REACT_APP_API_BASE_URL:-"TU-BACKEND-URL"}/health')${NC}"
echo -e "${BLUE}  .then(r => r.json())${NC}"
echo -e "${BLUE}  .then(console.log)${NC}"
echo ""

echo "Si ves errores CORS:"
echo "1. Verifica FRONTEND_URL en Render"
echo "2. Redeploy el backend"
echo "3. Revisa los logs en Render"
echo ""

echo "✨ ¡Configuración verificada!"