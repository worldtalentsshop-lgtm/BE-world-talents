#!/bin/bash

# ===================================
# 🔧 SCRIPT PARA GENERAR PACKAGE-LOCK.JSON
# Genera lock file para usar npm ci en Docker
# ===================================

echo "📦 === GENERANDO PACKAGE-LOCK.JSON ==="
echo "====================================="

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encuentra package.json"
    echo "   Ejecuta este script desde el directorio frontend/"
    exit 1
fi

# Verificar si ya existe package-lock.json
if [ -f "package-lock.json" ]; then
    echo "⚠️  package-lock.json ya existe"
    read -p "¿Quieres regenerarlo? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Operación cancelada"
        exit 0
    fi
    echo "🗑️  Eliminando package-lock.json existente..."
    rm package-lock.json
fi

# Limpiar node_modules si existe
if [ -d "node_modules" ]; then
    echo "🧹 Limpiando node_modules..."
    rm -rf node_modules
fi

# Limpiar caché de npm
echo "🧹 Limpiando caché de npm..."
npm cache clean --force

# Instalar dependencias y generar lock file
echo "📦 Instalando dependencias y generando package-lock.json..."
npm install

# Verificar que se generó correctamente
if [ -f "package-lock.json" ]; then
    echo "✅ package-lock.json generado exitosamente"
    
    # Mostrar información del lock file
    echo "📊 Información del lock file:"
    echo "   • Versión de npm: $(npm --version)"
    echo "   • Tamaño del archivo: $(wc -l < package-lock.json) líneas"
    echo "   • Lockfile version: $(grep '"lockfileVersion"' package-lock.json | cut -d':' -f2 | tr -d ' ,')"
    
    echo ""
    echo "🐳 Ahora puedes usar npm ci en Docker:"
    echo "   • Dockerfile.prod se actualizará para usar npm ci"
    echo "   • Build será más rápido y reproducible"
    
    # Preguntar si actualizar Dockerfile
    read -p "¿Actualizar Dockerfile.prod para usar npm ci? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Actualizar Dockerfile.prod
        sed -i.bak 's/COPY package\.json \.\//COPY package*.json .\//g' Dockerfile.prod
        sed -i.bak 's/npm install --silent/npm ci --silent/g' Dockerfile.prod
        echo "✅ Dockerfile.prod actualizado para usar npm ci"
        echo "   (backup guardado como Dockerfile.prod.bak)"
    fi
    
else
    echo "❌ Error: No se pudo generar package-lock.json"
    exit 1
fi

echo ""
echo "🎯 PRÓXIMOS PASOS:"
echo "=================="
echo "1. Commitear package-lock.json al repositorio"
echo "2. Ejecutar: ./deploy-dockerhub.sh"
echo "3. El build Docker será más rápido y consistente"

echo ""
echo "✅ ¡Configuración de npm ci lista!"