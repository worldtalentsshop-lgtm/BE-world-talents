#!/bin/sh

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
  else
    # Estamos en producción - usar host externo
    echo "🌐 Detectado ambiente de producción - conectando a host externo '$DB_HOST'"
    local db_host="${DB_HOST:-localhost}"
  fi
  
  local db_port="${DB_PORT:-3306}"
  
  while ! nc -z "$db_host" "$db_port"; do
    if [ $attempt -ge $max_attempts ]; then
      echo "❌ Timeout esperando la base de datos después de $max_attempts intentos"
      echo "   Host: $db_host"
      echo "   Port: $db_port"
      echo "   Verificar configuración de red y firewall"
      exit 1
    fi
    echo "Base de datos no está lista - intento $attempt/$max_attempts (${db_host}:${db_port})"
    sleep 2
    attempt=$((attempt + 1))
  done
  
  echo "✅ Base de datos conectada en ${db_host}:${db_port}!"
  # Wait a bit more to ensure database is fully ready
  sleep 5
}

# Wait for database
wait_for_db

# 🔍 DEBUG DE VARIABLES DE ENTORNO EN RUNTIME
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