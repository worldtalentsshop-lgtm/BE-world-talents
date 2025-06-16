#!/bin/bash

# ===================================
# 🔥 FORCE REBUILD - SIN CACHE
# Para cuando necesitas garantizar rebuild completo
# ===================================

set -e

echo "🔥 === FORCE REBUILD COMPLETO ==="
echo "⚠️  Esto puede tomar más tiempo pero garantiza cambios"
echo ""

# Limpiar todo el cache de Docker
echo "🧹 Paso 1: Limpiando cache de Docker..."
docker system prune -af --volumes

# Limpiar imágenes de world-talents específicamente
echo "🧹 Paso 2: Limpiando imágenes existentes..."
docker images | grep worldtalent/world-talents-backend | awk '{print $3}' | xargs docker rmi -f 2>/dev/null || true

# Build sin cache
echo "🔨 Paso 3: Build sin cache..."
docker build --no-cache --pull -f Dockerfile.prod -t worldtalent/world-talents-backend:latest .

# Tag con timestamp único
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
docker tag worldtalent/world-talents-backend:latest worldtalent/world-talents-backend:$TIMESTAMP

# Push
echo "📤 Paso 4: Push a Docker Hub..."
docker push worldtalent/world-talents-backend:latest
docker push worldtalent/world-talents-backend:$TIMESTAMP

echo ""
echo "✅ ¡FORCE REBUILD COMPLETADO!"
echo "🏷️  Imagen latest: worldtalent/world-talents-backend:latest"
echo "🏷️  Imagen timestamped: worldtalent/world-talents-backend:$TIMESTAMP"
echo ""
echo "🎯 La imagen en Docker Hub ahora tiene TODOS los cambios aplicados"
echo "🎯 Render automáticamente detectará la nueva imagen"
