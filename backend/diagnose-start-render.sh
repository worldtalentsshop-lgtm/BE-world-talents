#!/bin/bash

echo "🔍 === DIAGNÓSTICO ESPECÍFICO DE start-render.sh ==="
echo ""

echo "📁 Directorio actual: $(pwd)"
echo "👤 Usuario actual: $(whoami)"
echo "🆔 UID: $(id -u) GID: $(id -g)"
echo ""

echo "🔍 Verificando archivos .sh:"
find . -name "*.sh" -type f -exec ls -la {} \;
echo ""

echo "🔍 Verificando start-render.sh específicamente:"
if [ -f "start-render.sh" ]; then
    echo "✅ Archivo existe"
    echo "📊 Permisos: $(ls -la start-render.sh)"
    echo "🔍 Es ejecutable: $(test -x start-render.sh && echo 'SÍ' || echo 'NO')"
    
    echo ""
    echo "🔍 Primeras líneas del archivo:"
    head -5 start-render.sh
    
    echo ""
    echo "🔍 Verificando formato de líneas:"
    if command -v file > /dev/null; then
        file start-render.sh
    else
        echo "Comando 'file' no disponible"
    fi
    
    echo ""
    echo "🔍 Verificando caracteres especiales:"
    if command -v od > /dev/null; then
        echo "Primeros 50 bytes en formato octal:"
        od -c start-render.sh | head -3
    else
        echo "Comando 'od' no disponible"
    fi
    
    echo ""
    echo "🧪 Intentando ejecutar manualmente:"
    if ./start-render.sh --test 2>&1 | head -5; then
        echo "✅ Script puede ejecutarse"
    else
        echo "❌ Error al ejecutar script"
    fi
    
else
    echo "❌ start-render.sh NO EXISTE"
fi

echo ""
echo "🔍 Verificando dependencias del script:"
echo "- bash: $(which bash 2>/dev/null || echo 'NO ENCONTRADO')"
echo "- sh: $(which sh 2>/dev/null || echo 'NO ENCONTRADO')"
echo "- node: $(which node 2>/dev/null || echo 'NO ENCONTRADO')"
echo "- nc: $(which nc 2>/dev/null || echo 'NO ENCONTRADO')"

echo ""
echo "🔍 Variables de entorno relevantes:"
echo "- HOME: $HOME"
echo "- PATH: $PATH"
echo "- SHELL: $SHELL"
echo "- NODE_ENV: $NODE_ENV"

echo ""
echo "=== FIN DEL DIAGNÓSTICO ==="
