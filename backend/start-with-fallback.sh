#!/bin/bash

# ===================================
# 🚀 SCRIPT DE INICIO CON FALLBACK
# Garantiza que el servidor inicie sin importar qué
# ===================================

echo "🔍 === VERIFICANDO SCRIPTS DE INICIO ==="

# Verificar si start-render.sh existe y es ejecutable
if [ -x "./start-render.sh" ]; then
    echo "✅ start-render.sh encontrado - ejecutando script completo"
    exec ./start-render.sh
elif [ -f "./start-render.sh" ]; then
    echo "⚠️  start-render.sh existe pero no es ejecutable - corrigiendo permisos"
    chmod +x ./start-render.sh
    exec ./start-render.sh
elif [ -x "./start-simple.sh" ]; then
    echo "⚠️  start-render.sh no encontrado - usando fallback simple"
    exec ./start-simple.sh
elif [ -f "./start-simple.sh" ]; then
    echo "⚠️  start-simple.sh existe pero no es ejecutable - corrigiendo permisos"
    chmod +x ./start-simple.sh
    exec ./start-simple.sh
else
    echo "❌ No se encontraron scripts de inicio - iniciando directamente"
    echo "🎯 Iniciando servidor con Node.js..."
    exec node src/index.js
fi
