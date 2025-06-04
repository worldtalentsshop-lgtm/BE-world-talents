#!/bin/bash

# AUTO-MIGRATION: external_id setup
# Este script se ejecuta automáticamente durante el startup de Docker

echo "🔄 Checking and applying external_id migration..."

# Esperar a que MySQL esté listo
echo "⏳ Waiting for database to be ready..."
while ! mysqladmin ping -h"$DB_HOST" -u"$DB_USER" -p"$DB_PASSWORD" --silent; do
    sleep 1
done

echo "✅ Database is ready"

# Aplicar migración SQL
echo "📝 Applying external_id migration..."

mysql -h"$DB_HOST" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" << 'EOF'

-- 1. Agregar columna external_id si no existe
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS external_id VARCHAR(32) NULL 
COMMENT 'Public-safe external identifier for URLs';

-- 2. Crear índice único si no existe
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_external_id ON users(external_id);

-- 3. Generar external_ids para usuarios existentes sin uno
UPDATE users 
SET external_id = CONCAT(
    'u_', 
    CONV(UNIX_TIMESTAMP(NOW()), 10, 36), 
    '_', 
    SUBSTRING(MD5(CONCAT(id, email, RAND())), 1, 8)
)
WHERE external_id IS NULL;

-- 4. Verificar resultados
SELECT 
    'MIGRATION_STATS:' as info,
    COUNT(*) as total_users,
    COUNT(external_id) as users_with_external_id,
    CASE 
        WHEN COUNT(*) = COUNT(external_id) THEN 'SUCCESS' 
        ELSE 'INCOMPLETE' 
    END as status
FROM users;

EOF

echo "✅ external_id migration completed"
