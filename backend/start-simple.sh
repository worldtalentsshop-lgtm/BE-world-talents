#!/bin/bash

# ===================================
# 🚀 SCRIPT DE INICIO SIMPLE PARA PRODUCCIÓN
# Backup si start-render.sh falla
# ===================================

echo "🚀 === INICIO SIMPLE DE WORLD TALENTS BACKEND ==="
echo "Directorio: $(pwd)"
echo "Usuario: $(whoami)"
echo ""

# Verificar archivos
echo "📁 Archivos en directorio:"
ls -la

echo ""
echo "🔍 Verificando dependencias críticas..."

# Verificar Node.js
if command -v node &> /dev/null; then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js no encontrado"
    exit 1
fi

# Verificar NPM
if command -v npm &> /dev/null; then
    echo "✅ NPM: $(npm --version)"
else
    echo "❌ NPM no encontrado"
    exit 1
fi

# Verificar archivo principal
if [ -f "src/index.js" ]; then
    echo "✅ Archivo principal: src/index.js encontrado"
else
    echo "❌ src/index.js no encontrado"
    exit 1
fi

echo ""
echo "🎯 Iniciando servidor directamente..."
exec node src/index.js
