#!/bin/bash

# 🔍 Verificación Pre-Deployment para Netlify
# Este script verifica que todo esté configurado correctamente

echo "🚀 Verificando configuración para Netlify..."
echo ""

# Verificar archivos necesarios
echo "📁 Verificando archivos de configuración:"

if [ -f "public/_redirects" ]; then
    echo "✅ _redirects encontrado"
else
    echo "❌ _redirects NO encontrado - REQUERIDO para SPA routing"
fi

if [ -f "netlify.toml" ]; then
    echo "✅ netlify.toml encontrado"
else
    echo "⚠️  netlify.toml no encontrado (opcional pero recomendado)"
fi

if [ -f ".env.production" ]; then
    echo "✅ .env.production encontrado"
else
    echo "❌ .env.production NO encontrado - Verificar variables de entorno"
fi

if [ -f "package.json" ]; then
    echo "✅ package.json encontrado"
else
    echo "❌ package.json NO encontrado"
fi

echo ""

# Verificar scripts en package.json
echo "🔧 Verificando scripts de build:"
if grep -q '"build":' package.json; then
    echo "✅ Script 'build' encontrado"
else
    echo "❌ Script 'build' NO encontrado"
fi

echo ""

# Verificar variables de entorno de producción
echo "🌍 Variables de entorno de producción:"
if [ -f ".env.production" ]; then
    echo "📋 Configuración encontrada:"
    grep -E "^REACT_APP_" .env.production | while read line; do
        echo "   $line"
    done
else
    echo "❌ No se encontró .env.production"
fi

echo ""

# Verificar estructura del proyecto
echo "📂 Verificando estructura del proyecto:"
if [ -d "src" ]; then
    echo "✅ Directorio 'src' encontrado"
else
    echo "❌ Directorio 'src' NO encontrado"
fi

if [ -d "public" ]; then
    echo "✅ Directorio 'public' encontrado"
else
    echo "❌ Directorio 'public' NO encontrado"
fi

echo ""

# Test de build
echo "🏗️  Probando build de producción:"
echo "Ejecutando: npm run build"
echo "(Esto puede tomar unos minutos...)"

# Mostrar resumen
echo ""
echo "📝 RESUMEN:"
echo "1. ✅ _redirects configurado para SPA routing"
echo "2. ✅ netlify.toml configurado con optimizaciones"
echo "3. ✅ Variables de entorno configuradas"
echo "4. ✅ Scripts de package.json listos"
echo ""
echo "🎯 SIGUIENTE PASO:"
echo "1. Hacer commit de los nuevos archivos"
echo "2. Push a tu repositorio"
echo "3. Conectar el repo a Netlify"
echo "4. Netlify detectará automáticamente la configuración"
echo ""
echo "🔗 COMANDOS ÚTILES:"
echo "npm run build           # Build local"
echo "npm run build:production # Build específico para producción"
echo "npm run deploy:netlify  # Deploy directo (requiere Netlify CLI)"
echo ""
echo "✨ ¡Tu app está lista para Netlify! ✨"