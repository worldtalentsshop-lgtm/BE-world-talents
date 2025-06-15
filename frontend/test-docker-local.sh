#!/bin/bash

# ===================================
# 🧪 SCRIPT DE TEST LOCAL DOCKER FRONTEND
# Prueba imagen Docker localmente antes de deploy
# ===================================

set -e

# Configuración
IMAGE_NAME="world-talents-frontend"
CONTAINER_NAME="wt-frontend-test"
PORT="3333"

echo "🧪 === TEST LOCAL DE IMAGEN DOCKER FRONTEND ==="
echo "📦 Imagen: $IMAGE_NAME"
echo "🚢 Contenedor: $CONTAINER_NAME"
echo "🌐 Puerto: $PORT"
echo "=============================================="

# Verificar que el Dockerfile.prod existe
if [ ! -f "Dockerfile.prod" ]; then
    echo "❌ Error: No se encuentra Dockerfile.prod"
    exit 1
fi

# Limpiar contenedores previos
echo "🧹 Limpiando contenedores previos..."
docker stop $CONTAINER_NAME 2>/dev/null || true
docker rm $CONTAINER_NAME 2>/dev/null || true

# Build de la imagen
echo "🔨 Construyendo imagen Docker..."
docker build -f Dockerfile.prod -t $IMAGE_NAME:test .

# Ejecutar contenedor
echo "🚀 Iniciando contenedor..."
docker run -d --name $CONTAINER_NAME -p $PORT:3000 $IMAGE_NAME:test

# Esperar a que inicie
echo "⏳ Esperando a que la aplicación inicie..."
sleep 10

# Tests básicos
echo "🧪 Ejecutando tests básicos..."

# Test 1: Health check
echo "   • Health check..."
if curl -f http://localhost:$PORT/health >/dev/null 2>&1; then
    echo "     ✅ Health check: OK"
else
    echo "     ❌ Health check: FAILED"
fi

# Test 2: Página principal
echo "   • Página principal..."
if curl -f http://localhost:$PORT >/dev/null 2>&1; then
    echo "     ✅ Página principal: OK"
else
    echo "     ❌ Página principal: FAILED"
fi

# Test 3: Static assets
echo "   • Static assets..."
if curl -f http://localhost:$PORT/static/css/ >/dev/null 2>&1; then
    echo "     ✅ CSS assets: OK"
else
    echo "     ⚠️  CSS assets: No encontrados (normal si no hay build)"
fi

# Test 4: SPA routing
echo "   • SPA routing..."
if curl -f http://localhost:$PORT/dashboard >/dev/null 2>&1; then
    echo "     ✅ SPA routing: OK"
else
    echo "     ❌ SPA routing: FAILED"
fi

# Mostrar logs
echo ""
echo "📋 Últimos logs del contenedor:"
docker logs --tail 10 $CONTAINER_NAME

# Mostrar información de la imagen
echo ""
echo "📊 Información de la imagen:"
docker images $IMAGE_NAME:test --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"

echo ""
echo "🌐 Aplicación disponible en: http://localhost:$PORT"
echo ""
echo "📋 Comandos útiles:"
echo "   • Ver logs: docker logs -f $CONTAINER_NAME"
echo "   • Entrar al contenedor: docker exec -it $CONTAINER_NAME /bin/sh"
echo "   • Parar test: docker stop $CONTAINER_NAME"
echo "   • Limpiar: docker rm $CONTAINER_NAME && docker rmi $IMAGE_NAME:test"
echo ""

# Preguntar si mantener corriendo
read -p "¿Mantener el contenedor corriendo para inspección? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "🛑 Deteniendo y limpiando..."
    docker stop $CONTAINER_NAME
    docker rm $CONTAINER_NAME
    echo "✅ Limpieza completada"
else
    echo "🚀 Contenedor manteniéndose activo en http://localhost:$PORT"
    echo "   Ejecuta 'docker stop $CONTAINER_NAME' cuando termines"
fi

echo "🎉 ¡Test local completado!"