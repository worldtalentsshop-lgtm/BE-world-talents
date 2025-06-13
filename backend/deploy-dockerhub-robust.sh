#!/bin/bash

# ===================================
# 🐳 BUILD Y DEPLOY A DOCKER HUB - VERSIÓN ROBUSTA
# Con validaciones pre-build
# ===================================

DOCKER_USERNAME="${1:-worldtalent}"
IMAGE_NAME="world-talents-backend"
TAG="latest"
FULL_IMAGE_NAME="$DOCKER_USERNAME/$IMAGE_NAME:$TAG"

echo "🐳 === BUILD Y DEPLOY A DOCKER HUB (ROBUSTO) ==="
echo "📦 Imagen: $FULL_IMAGE_NAME"
echo "========================================"

# 🔍 VALIDACIONES PRE-BUILD
echo "🔍 Ejecutando validaciones pre-build..."

# Verificar archivos críticos
echo "📋 Verificando archivos críticos..."
CRITICAL_FILES=(
    "Dockerfile.prod"
    "package.json"
    "src/index.js"
    "start-render.sh"
    "validate-env.js"
)

MISSING_FILES=()
for file in "${CRITICAL_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        MISSING_FILES+=("$file")
    else
        echo "✅ $file - OK"
    fi
done

if [ ${#MISSING_FILES[@]} -ne 0 ]; then
    echo "❌ Archivos críticos faltantes:"
    printf '%s\n' "${MISSING_FILES[@]}"
    exit 1
fi

# Verificar archivos opcionales de debug
echo "📋 Verificando archivos de debug opcionales..."
OPTIONAL_FILES=(
    "debug-env-runtime.js"
    "test-external-db.js"
)

for file in "${OPTIONAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file - Disponible"
    else
        echo "⚠️  $file - No encontrado (opcional)"
    fi
done

# Verificar permisos de scripts
echo "📋 Verificando permisos de scripts..."
if [ -f "start-render.sh" ]; then
    chmod +x start-render.sh
    echo "✅ start-render.sh - Permisos ajustados"
fi

if [ -f "validate-env.js" ]; then
    chmod +x validate-env.js 
    echo "✅ validate-env.js - Permisos ajustados"
fi

if [ -f "debug-env-runtime.js" ]; then
    chmod +x debug-env-runtime.js
    echo "✅ debug-env-runtime.js - Permisos ajustados"
fi

# Verificar sintaxis de Dockerfile
echo "📋 Verificando sintaxis de Dockerfile..."
if docker build --dry-run -f Dockerfile.prod . >/dev/null 2>&1; then
    echo "✅ Dockerfile.prod - Sintaxis OK"
else
    echo "❌ Error en sintaxis de Dockerfile.prod"
    exit 1
fi

echo "✅ Todas las validaciones pre-build pasaron!"
echo ""

# 🔑 VERIFICAR LOGIN
echo "🔑 Verificando login en Docker Hub..."
if docker info 2>/dev/null | grep -q "Username"; then
    CURRENT_USER=$(docker info 2>/dev/null | grep Username | awk '{print $2}')
    echo "✅ Logueado como: $CURRENT_USER"
    
    if [ "$CURRENT_USER" != "$DOCKER_USERNAME" ]; then
        echo "⚠️  Usuario actual ($CURRENT_USER) diferente al target ($DOCKER_USERNAME)"
        read -p "¿Continuar de todos modos? (y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "❌ Deploy cancelado"
            exit 1
        fi
    fi
else
    echo "⚠️  No estás logueado en Docker Hub"
    echo "   Ejecuta: docker login"
    read -p "¿Quieres hacer login ahora? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker login
        if [ $? -ne 0 ]; then
            echo "❌ Login falló"
            exit 1
        fi
    else
        echo "❌ Se requiere login para continuar"
        exit 1
    fi
fi

# 🔨 BUILD
echo "🔨 Construyendo imagen..."
echo "📋 Comando: docker build -f Dockerfile.prod -t $FULL_IMAGE_NAME ."

if docker build -f Dockerfile.prod -t "$FULL_IMAGE_NAME" .; then
    echo "✅ Imagen construida exitosamente!"
else
    echo "❌ Error durante la construcción"
    exit 1
fi

# 📦 PUSH
echo "📦 Subiendo imagen a Docker Hub..."
echo "📋 Comando: docker push $FULL_IMAGE_NAME"

if docker push "$FULL_IMAGE_NAME"; then
    echo "✅ Imagen subida exitosamente!"
else
    echo "❌ Error durante el push"
    exit 1
fi

# 🎉 SUCCESS
echo ""
echo "🎉 ¡DEPLOY COMPLETADO CON ÉXITO!"
echo "========================================"
echo "📦 Imagen: $FULL_IMAGE_NAME"
echo "🔗 URL: https://hub.docker.com/r/$DOCKER_USERNAME/$IMAGE_NAME"
echo ""
echo "🚀 Para usar en Render:"
echo "   Image URL: $FULL_IMAGE_NAME"
echo "   Port: 3001"
echo ""
echo "📋 Próximos pasos:"
echo "1. Configurar variables de entorno en Render"
echo "2. Verificar logs de deploy"
echo "3. Probar endpoints"
echo "========================================"
