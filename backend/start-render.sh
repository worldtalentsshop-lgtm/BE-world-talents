#!/bin/bash

echo "🚀 Iniciando World Talents Backend..."

# Function to check if database is ready
wait_for_db() {
  echo "⏳ Esperando que la base de datos esté lista..."
  local max_attempts=30
  local attempt=1
  
  # Detectar si estamos en Docker o Render
  if [ -f /.dockerenv ] || [ "$DOCKER_ENV" = "true" ]; then
    # Estamos en Docker - usar servicio interno
    echo "🐳 Detectado ambiente Docker - conectando a servicio interno 'db'"
    local db_host="db"
    local db_port=${DB_PORT:-3306}
  else
    # Estamos en Render - usar variables de entorno
    echo "☁️  Detectado ambiente Render - usando variables de entorno"
    local db_host=${DB_HOST:-"localhost"}
    local db_port=${DB_PORT:-3306}
  fi
  
  while [ $attempt -le $max_attempts ]; do
    echo "🔍 Intento $attempt/$max_attempts - Verificando $db_host:$db_port..."
    
    if nc -z "$db_host" "$db_port" 2>/dev/null; then
      echo "✅ Base de datos conectada en $db_host:$db_port"
      return 0
    fi
    
    echo "⏳ Base de datos no disponible, esperando 2 segundos..."
    sleep 2
    attempt=$((attempt + 1))
  done
  
  echo "⚠️  Base de datos no disponible después de $max_attempts intentos"
  echo "🎯 Continuando con el inicio (la app intentará conectar al iniciar)..."
}

# Wait for database
wait_for_db

echo "🔍 Ejecutando debug de variables de entorno..."
node debug-env-runtime.js

# 🔍 VALIDAR VARIABLES DE ENTORNO ANTES DE CONTINUAR
echo "🔍 Validando configuración de variables de entorno..."
if node validate-env.js; then
  echo "✅ Variables de entorno validadas correctamente!"
else
  echo "⚠️  Advertencia: Problemas con variables de entorno - continuando..."
fi

# Run migrations with error handling
echo "🔄 Ejecutando migraciones de base de datos..."
if node migrate-batch-templates.js; then
  echo "✅ Migraciones de templates ejecutadas exitosamente!"
else
  echo "⚠️  Advertencia: Error en migraciones de templates - continuando..."
fi

# Run external_id migration
echo "🔄 Ejecutando migración de external_id..."
if node src/utils/auto-migration.js; then
  echo "✅ Migración de external_id ejecutada exitosamente!"
else
  echo "⚠️  Advertencia: Error en migración de external_id - se reintentará en el startup..."
fi

# 🆕 EJECUTAR MIGRACIONES AUTOMÁTICAS DE PRODUCCIÓN
echo "🔄 Ejecutando migraciones automáticas de producción..."
if node migrate-all-production.js; then
  echo "✅ Migraciones de producción ejecutadas exitosamente!"
else
  echo "⚠️  Advertencia: Error en migraciones de producción - continuando..."
fi

# Start the application
echo "🎯 Iniciando servidor backend..."
exec node src/index.js
