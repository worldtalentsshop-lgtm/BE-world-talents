#!/bin/bash

# ===================================
# 🔍 DIAGNÓSTICO DE DOCKER HUB
# Verifica configuración y permisos
# ===================================

echo "🔍 === DIAGNÓSTICO DE DOCKER HUB ==="
echo "===================================="
echo ""

# Verificar login actual
echo "🔑 Usuario actual de Docker:"
docker info 2>/dev/null | grep Username || echo "❌ No logueado"
echo ""

# Verificar configuración
echo "📋 Configuración de Docker:"
if [ -f ~/.docker/config.json ]; then
    echo "✅ Archivo de configuración existe"
    echo "🏠 Registries configurados:"
    cat ~/.docker/config.json | grep -A5 -B5 "auths" || echo "No hay auths configurados"
else
    echo "❌ No hay archivo de configuración"
fi
echo ""

# Verificar credenciales almacenadas
echo "🔐 Credenciales almacenadas:"
if command -v docker-credential-desktop &> /dev/null; then
    echo "✅ Docker Desktop credential helper disponible"
else
    echo "⚠️  Docker Desktop credential helper no encontrado"
fi
echo ""

# Verificar conectividad
echo "🌐 Conectividad con Docker Hub:"
if curl -s https://index.docker.io/v1/ > /dev/null; then
    echo "✅ Conexión a Docker Hub OK"
else
    echo "❌ Sin conexión a Docker Hub"
fi
echo ""

echo "🎯 SOLUCIONES RECOMENDADAS:"
echo "1. docker logout && docker login"
echo "2. Verificar nombre de usuario exacto"
echo "3. Verificar nombre de imagen"
echo "4. Crear repositorio en Docker Hub"
echo "===================================="
