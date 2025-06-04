#!/bin/bash

# DOCKER HEALTH CHECK: Verificar que external_id esté configurado
# Este script se ejecuta durante el health check del contenedor

echo "🔍 Checking external_id setup in database..."

# Conectar a MySQL y verificar
mysql -h db -u worldtalents -ppassword world_talents << 'EOF'
SELECT 
    'HEALTH_CHECK' as check_type,
    COUNT(*) as total_users,
    COUNT(external_id) as users_with_external_id,
    CASE 
        WHEN COUNT(*) = 0 THEN 'NO_USERS'
        WHEN COUNT(*) = COUNT(external_id) THEN 'ALL_GOOD'
        ELSE 'NEEDS_MIGRATION'
    END as status
FROM users;
EOF

echo "✅ External ID health check completed"
