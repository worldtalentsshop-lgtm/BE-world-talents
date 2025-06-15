#!/bin/sh

# ===================================
# 🚀 ENTRYPOINT PERSONALIZADO PARA RENDER
# Garantiza que directorios nginx existan
# ===================================

echo "🐳 Iniciando World Talents Frontend..."

# Crear directorios de cache necesarios si no existen
echo "📁 Verificando directorios nginx..."
mkdir -p /tmp/nginx/cache/client_temp \
         /tmp/nginx/cache/proxy_temp \
         /tmp/nginx/cache/fastcgi_temp \
         /tmp/nginx/cache/uwsgi_temp \
         /tmp/nginx/cache/scgi_temp \
         /var/log/nginx

# Asegurar permisos correctos
chmod -R 755 /tmp/nginx /var/log/nginx 2>/dev/null || true
chown -R $(whoami):$(whoami) /tmp/nginx /var/log/nginx 2>/dev/null || true

# Crear PID file
touch /tmp/nginx.pid
chmod 644 /tmp/nginx.pid 2>/dev/null || true

# Verificar que nginx config es válida
echo "🔍 Verificando configuración nginx..."
if nginx -t; then
    echo "✅ Configuración nginx válida"
else
    echo "❌ Error en configuración nginx"
    exit 1
fi

# Mostrar información del container
echo "📋 Información del container:"
echo "   Usuario: $(whoami)"
echo "   UID: $(id -u)"
echo "   Directorio: $(pwd)"
echo "   Archivos React: $(ls -la /usr/share/nginx/html | wc -l) archivos"

# Ejecutar nginx
echo "🚀 Iniciando nginx..."
exec nginx -g "daemon off;"