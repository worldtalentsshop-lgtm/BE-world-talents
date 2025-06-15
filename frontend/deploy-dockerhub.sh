#!/bin/bash

# ===================================
# 🚀 SCRIPT DE DEPLOY FRONTEND A DOCKER HUB
# Automatiza build y push de imagen React
# ===================================

set -e  # Exit on any error

# Configuración
DOCKER_USERNAME=${DOCKER_USERNAME:-"worldtalent"}
IMAGE_NAME="world-talents-frontend"
VERSION=${VERSION:-"render-optimized"}
FULL_IMAGE_NAME="$DOCKER_USERNAME/$IMAGE_NAME:$VERSION"

echo "🐳 === BUILD Y DEPLOY FRONTEND A DOCKER HUB ==="
echo "📦 Imagen: $FULL_IMAGE_NAME"
echo "🎯 Tipo: React SPA optimizada con Nginx"
echo "==============================================="

# Verificar que estamos en el directorio correcto
if [ ! -f "Dockerfile.prod.render" ]; then
    echo "❌ Error: No se encuentra Dockerfile.prod.render"
    echo "   Ejecuta este script desde el directorio frontend/"
    exit 1
fi

if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encuentra package.json"
    echo "   Ejecuta este script desde el directorio frontend/"
    exit 1
fi

# Verificar configuración de npm
echo "🔍 Verificando configuración de npm..."
if [ ! -f "package-lock.json" ]; then
    echo "⚠️  No se encontró package-lock.json"
    echo "   Usando npm install en lugar de npm ci"
    echo "   Para mayor consistencia, ejecuta: ./generate-package-lock.sh"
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

# Mostrar información del build
echo "📋 Información del build:"
echo "   • Node.js: $(node --version 2>/dev/null || echo 'No instalado')"
echo "   • NPM: $(npm --version 2>/dev/null || echo 'No instalado')"
echo "   • React App: $(grep '"name"' package.json | cut -d'"' -f4)"
echo ""

# Build de la imagen (multi-stage)
echo "🔨 Construyendo imagen React (multi-stage build OPTIMIZADA PARA RENDER)..."
echo "   Etapa 1: Build de React con Node.js"
echo "   Etapa 2: Servir con Nginx (sin permisos root)"
docker build -f Dockerfile.prod.render -t $FULL_IMAGE_NAME .

# Verificar que el build fue exitoso
if [ $? -ne 0 ]; then
    echo "❌ Error: Build de Docker falló"
    echo ""
    echo "🔧 POSIBLES SOLUCIONES:"
    echo "1. Generar package-lock.json: ./generate-package-lock.sh"
    echo "2. Usar Dockerfile robusto: docker build -f Dockerfile.prod.robust -t $FULL_IMAGE_NAME ."
    echo "3. Verificar que nginx.main.conf y nginx.conf.render existen"
    echo "4. Limpiar caché Docker: docker system prune -f"
    echo "5. Verificar conexión a internet"
    exit 1
fi

# Verificar que la imagen se construyó correctamente
echo "🔍 Verificando imagen construida..."
if docker image inspect $FULL_IMAGE_NAME >/dev/null 2>&1; then
    echo "✅ Imagen construida exitosamente"
else
    echo "❌ Error: La imagen no se construyó correctamente"
    echo "   Verificando imágenes disponibles..."
    docker images | grep -E "(world-talents-frontend|worldtalent)" || echo "   No se encontraron imágenes relacionadas"
    exit 1
fi

# Optimizar imagen
echo "⚡ Optimizando imagen..."
docker image prune -f

# Test rápido de la imagen (opcional)
echo "🧪 Test rápido de la imagen..."
CONTAINER_ID=$(docker run -d -p 3333:3000 $FULL_IMAGE_NAME)
sleep 5
if curl -f http://localhost:3333/health >/dev/null 2>&1; then
    echo "✅ Test básico: OK"
else
    echo "⚠️  Test básico falló (continuando...)"
fi
docker stop $CONTAINER_ID >/dev/null 2>&1
docker rm $CONTAINER_ID >/dev/null 2>&1

# Push a Docker Hub
echo "📤 Enviando imagen a Docker Hub..."
docker push $FULL_IMAGE_NAME

# También crear tag latest para compatibilidad
echo "🏷️  Creando tag 'latest' para compatibilidad..."
docker tag $FULL_IMAGE_NAME "$DOCKER_USERNAME/$IMAGE_NAME:latest"
docker push "$DOCKER_USERNAME/$IMAGE_NAME:latest"

# Información final
IMAGE_SIZE=$(docker images $FULL_IMAGE_NAME --format "table {{.Size}}" | tail -n 1)
IMAGE_ID=$(docker images $FULL_IMAGE_NAME --format "table {{.ID}}" | tail -n 1)

echo "✅ ¡Deploy de frontend completado!"
echo "📊 Información de la imagen:"
echo "   • Tamaño: $IMAGE_SIZE"
echo "   • ID: $IMAGE_ID"
echo "   • Arquitectura: Multi-stage (React build + Nginx)"
echo "🔗 Imagen disponible en: https://hub.docker.com/r/$DOCKER_USERNAME/$IMAGE_NAME"
echo ""
echo "🎯 SIGUIENTE PASO: Configurar en Render"
echo "   1. Crear Web Service en Render"
echo "   2. Usar imagen: $FULL_IMAGE_NAME"
echo "   3. Configurar puerto: 3000"
echo "   4. Variables de entorno:"
echo "      - NODE_ENV=production"
echo "      - REACT_APP_API_URL=https://tu-backend.onrender.com"
echo "   5. Health check: /health"
echo "======================================="

# Cleanup opcional
read -p "¿Eliminar imagen local para ahorrar espacio? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker rmi $FULL_IMAGE_NAME
    echo "🗑️  Imagen local eliminada"
fi

echo "🎉 ¡Frontend listo para deploy en Render!"
echo "📝 Recuerda configurar REACT_APP_API_URL en Render"