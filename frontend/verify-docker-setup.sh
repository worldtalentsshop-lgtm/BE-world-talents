#!/bin/bash

# ===================================
# 📋 VERIFICADOR DE CONFIGURACIÓN DOCKER FRONTEND
# Verifica que toda la configuración esté lista
# ===================================

echo "🔍 === VERIFICANDO CONFIGURACIÓN DOCKER FRONTEND ==="
echo "===================================================="

# Verificar archivos Docker
echo "📁 Verificando archivos Docker..."
files=(
    "Dockerfile.prod"
    "nginx.conf"
    ".dockerignore"
    "deploy-dockerhub.sh"
    "deploy-dockerhub.ps1"
    "test-docker-local.sh"
    ".env.production.render"
    "package.json"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file - FALTANTE"
    fi
done

# Verificar package.json scripts
echo ""
echo "🔧 Verificando scripts en package.json..."
if grep -q "build:docker" package.json; then
    echo "   ✅ build:docker"
else
    echo "   ❌ build:docker - FALTANTE"
fi

if grep -q "deploy:dockerhub" package.json; then
    echo "   ✅ deploy:dockerhub"
else
    echo "   ❌ deploy:dockerhub - FALTANTE"
fi

# Verificar Docker disponible
echo ""
echo "🐳 Verificando Docker..."
if command -v docker &> /dev/null; then
    echo "   ✅ Docker instalado"
    if docker info &> /dev/null; then
        echo "   ✅ Docker corriendo"
    else
        echo "   ⚠️  Docker no está corriendo"
    fi
else
    echo "   ❌ Docker no instalado"
fi

# Verificar Node.js
echo ""
echo "📦 Verificando Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js $NODE_VERSION"
else
    echo "   ❌ Node.js no instalado"
fi

if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "   ✅ NPM $NPM_VERSION"
else
    echo "   ❌ NPM no instalado"
fi

echo ""
echo "📋 COMANDOS DISPONIBLES:"
echo "======================="
echo "• Test local:     ./test-docker-local.sh"
echo "• Deploy Linux:   ./deploy-dockerhub.sh"
echo "• Deploy Windows: powershell deploy-dockerhub.ps1"
echo "• Build Docker:   npm run build:docker"
echo "• Deploy NPM:     npm run deploy:dockerhub"

echo ""
echo "🎯 PRÓXIMOS PASOS:"
echo "=================="
echo "1. Hacer scripts ejecutables: chmod +x *.sh"
echo "2. Test local: ./test-docker-local.sh"
echo "3. Deploy: ./deploy-dockerhub.sh"
echo "4. Configurar Render con imagen generada"

echo ""
echo "✅ ¡Configuración Docker Frontend verificada!"