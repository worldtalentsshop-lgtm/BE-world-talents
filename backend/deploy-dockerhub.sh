#!/bin/bash

# ===================================
# 🚀 SCRIPT DE DEPLOY A DOCKER HUB
# Automatiza build y push de imagen
# ===================================

set -e  # Exit on any error

# Configuración
DOCKER_USERNAME=${DOCKER_USERNAME:-"worldtalent"}
IMAGE_NAME="world-talents-backend"
VERSION=${VERSION:-"latest"}
FULL_IMAGE_NAME="$DOCKER_USERNAME/$IMAGE_NAME:$VERSION"

echo "🐳 === BUILD Y DEPLOY A DOCKER HUB ==="
echo "📦 Imagen: $FULL_IMAGE_NAME"
echo "🔧 Flags disponibles:"
echo "   --no-cache       No usar cache de Docker"
echo "   --force-rebuild  Rebuild completo (--no-cache + --pull)"
echo "   --clean-all      Limpiar TODO el cache antes del build"
echo "======================================"

# Verificar que estamos en el directorio correcto
if [ ! -f "Dockerfile.prod" ]; then
    echo "❌ Error: No se encuentra Dockerfile.prod"
    echo "   Ejecuta este script desde el directorio backend/"
    exit 1
fi

# Verificar login en Docker Hub
echo "🔑 Verificando login en Docker Hub..."
if ! docker info | grep -q "Username"; then
    echo "⚠️  No estás logueado en Docker Hub"
    echo "   Ejecuta: docker login"
    read -p "¿Quieres hacer login ahora? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker login
    else
        echo "❌ Login requerido para continuar"
        exit 1
    fi
fi

# Build de la imagen
echo "🔨 Construyendo imagen..."
BUILD_ARGS=""

# Procesar argumentos del script
for arg in "$@"; do
    case $arg in
        --no-cache)
            BUILD_ARGS="$BUILD_ARGS --no-cache"
            echo "🧹 Modo --no-cache activado (sin usar cache)"
            ;;
        --force-rebuild)
            BUILD_ARGS="$BUILD_ARGS --no-cache --pull"
            echo "🔥 Modo --force-rebuild activado (rebuild completo)"
            ;;
        --clean-all)
            echo "🧹 Limpiando TODO el cache de Docker..."
            docker system prune -af --volumes
            BUILD_ARGS="$BUILD_ARGS --no-cache --pull"
            echo "✅ Cache de Docker limpiado completamente"
            ;;
        *)
            # Otros argumentos se ignoran
            ;;
    esac
done

echo "🔧 Comandos de build: docker build $BUILD_ARGS -f Dockerfile.prod -t $FULL_IMAGE_NAME ."
docker build $BUILD_ARGS -f Dockerfile.prod -t $FULL_IMAGE_NAME .

# Optimizar imagen (optional)
echo "⚡ Optimizando imagen..."
docker image prune -f

# Push a Docker Hub
echo "📤 Enviando imagen a Docker Hub..."

# Crear también una versión con timestamp para garantizar cambios
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
TIMESTAMPED_IMAGE="$DOCKER_USERNAME/$IMAGE_NAME:$TIMESTAMP"

# Tag con timestamp
docker tag $FULL_IMAGE_NAME $TIMESTAMPED_IMAGE

# Push ambas versiones
echo "📤 Enviando $FULL_IMAGE_NAME..."
docker push $FULL_IMAGE_NAME

echo "📤 Enviando $TIMESTAMPED_IMAGE..."
docker push $TIMESTAMPED_IMAGE

echo "✅ Imágenes enviadas:"
echo "   🏷️  latest: $FULL_IMAGE_NAME"
echo "   🏷️  timestamped: $TIMESTAMPED_IMAGE"

# Información final
IMAGE_SIZE=$(docker images $FULL_IMAGE_NAME --format "table {{.Size}}" | tail -n 1)
echo "✅ ¡Deploy completado!"
echo "📊 Tamaño de imagen: $IMAGE_SIZE"
echo "🔗 Imagen disponible en: https://hub.docker.com/r/$DOCKER_USERNAME/$IMAGE_NAME"
echo ""
echo "🎯 SIGUIENTE PASO: Configurar en Render"
echo "   1. Crear Web Service en Render"
echo "   2. Usar imagen: $FULL_IMAGE_NAME"
echo "   3. Configurar variables de entorno según .env.template"
echo "   4. Configurar puerto: 3001"
echo "====================================="

# Cleanup opcional
read -p "¿Eliminar imágenes locales para ahorrar espacio? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker rmi $FULL_IMAGE_NAME $TIMESTAMPED_IMAGE 2>/dev/null || true
    echo "🗑️  Imágenes locales eliminadas"
fi

echo "🎉 ¡Listo para deploy en Render!"
