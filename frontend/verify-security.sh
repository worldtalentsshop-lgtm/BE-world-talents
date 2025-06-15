#!/bin/bash

# ===================================
# ✅ VERIFICADOR DE SEGURIDAD DOCKER
# Verifica que archivos sensibles estén protegidos
# ===================================

echo "🔒 === VERIFICANDO SEGURIDAD DE ARCHIVOS ==="
echo "============================================="

# Verificar .gitignore
echo "📝 Verificando .gitignore..."
if grep -q "\.env\.production\.render" .gitignore; then
    echo "   ✅ .env.production.render está en .gitignore"
else
    echo "   ❌ .env.production.render NO está en .gitignore"
fi

if grep -q "docker-.*\.log" .gitignore; then
    echo "   ✅ Logs de Docker están en .gitignore"
else
    echo "   ❌ Logs de Docker NO están en .gitignore"
fi

if grep -q "docker-credentials\.json" .gitignore; then
    echo "   ✅ Credenciales Docker están en .gitignore"
else
    echo "   ❌ Credenciales Docker NO están en .gitignore"
fi

# Verificar archivos sensibles
echo ""
echo "🔍 Verificando archivos sensibles..."
sensitive_files=(
    ".env.production.render"
    "docker-credentials.json"
    "deploy-debug.log"
    "docker-debug.log"
)

for file in "${sensitive_files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ⚠️  ENCONTRADO: $file (debería estar en .gitignore)"
    else
        echo "   ✅ OK: $file no encontrado"
    fi
done

# Verificar archivos example
echo ""
echo "📋 Verificando archivos template..."
if [ -f ".env.production.render.example" ]; then
    echo "   ✅ .env.production.render.example disponible"
else
    echo "   ❌ .env.production.render.example NO encontrado"
fi

# Verificar Dockerfile.prod
echo ""
echo "🐳 Verificando Dockerfile.prod..."
if grep -q "npm ci --omit=dev" Dockerfile.prod; then
    echo "   ✅ Dockerfile usa npm ci --omit=dev (correcto)"
elif grep -q "npm ci --only=production" Dockerfile.prod; then
    echo "   ⚠️  Dockerfile usa --only=production (deprecado)"
else
    echo "   ❌ Dockerfile no usa instalación optimizada"
fi

# Git status check
echo ""
echo "📊 Verificando estado Git..."
if command -v git &> /dev/null; then
    if git status --porcelain | grep -E '\.(env|key|pem|log)$' &> /dev/null; then
        echo "   ⚠️  Archivos sensibles detectados en staging:"
        git status --porcelain | grep -E '\.(env|key|pem|log)$'
    else
        echo "   ✅ No hay archivos sensibles en staging"
    fi
else
    echo "   ⚠️  Git no disponible para verificar"
fi

echo ""
echo "📋 RECOMENDACIONES:"
echo "==================="
echo "• Copia .env.production.render.example como .env.production.render"
echo "• Actualiza REACT_APP_API_URL con tu backend real"
echo "• Nunca commitees archivos .env.production.render"
echo "• Usa las variables en Render Dashboard, no en archivos"

echo ""
echo "🎯 PARA DEPLOY SEGURO:"
echo "======================"
echo "1. Verifica que archivos sensibles estén en .gitignore"
echo "2. Configura variables en Render Dashboard"
echo "3. Ejecuta: ./deploy-dockerhub.sh"

echo ""
echo "✅ ¡Verificación de seguridad completada!"