#!/bin/sh

echo "🚀 Iniciando World Talents Backend..."

# Function to check if database is ready
wait_for_db() {
  echo "⏳ Esperando que la base de datos esté lista..."
  local max_attempts=30
  local attempt=1
  
  while ! nc -z db 3306; do
    if [ $attempt -ge $max_attempts ]; then
      echo "❌ Timeout esperando la base de datos después de $max_attempts intentos"
      exit 1
    fi
    echo "Base de datos no está lista - intento $attempt/$max_attempts"
    sleep 2
    attempt=$((attempt + 1))
  done
  
  echo "✅ Base de datos conectada!"
  # Wait a bit more to ensure database is fully ready
  sleep 5
}

# Wait for database
wait_for_db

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

# Start the application
echo "🎯 Iniciando servidor backend..."
exec node src/index.js