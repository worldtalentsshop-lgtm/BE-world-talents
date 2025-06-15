#!/bin/bash

# ===================================
# 🚀 DEPLOY FRONTEND PARA RENDER
# Usa Dockerfile optimizado para permisos
# ===================================

set -e

echo "🐳 Building optimized Docker image for Render..."

# Variables
IMAGE_NAME="worldtalent/world-talents-frontend"
TAG="render-optimized"
DOCKERFILE="Dockerfile.prod.render"

# Verificar que el Dockerfile existe
if [ ! -f "$DOCKERFILE" ]; then
    echo "❌ Error: $DOCKERFILE no encontrado"
    exit 1
fi

# Build de la imagen
echo "📦 Building Docker image..."
docker build -f $DOCKERFILE -t ${IMAGE_NAME}:${TAG} .

# Tag como latest también
docker tag ${IMAGE_NAME}:${TAG} ${IMAGE_NAME}:latest

echo "✅ Build completed successfully!"

# Push a Docker Hub
echo "📤 Pushing to Docker Hub..."
docker push ${IMAGE_NAME}:${TAG}
docker push ${IMAGE_NAME}:latest

echo "🎉 Deploy completed!"
echo ""
echo "📋 Next steps:"
echo "1. Go to your Render dashboard"
echo "2. Update your service to use: ${IMAGE_NAME}:${TAG}"
echo "3. Redeploy the service"
echo ""
echo "🔍 Image details:"
echo "   Repository: ${IMAGE_NAME}"
echo "   Tag: ${TAG}"
echo "   Latest: ${IMAGE_NAME}:latest"