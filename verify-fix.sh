#!/bin/bash
# Script de verificación post-rebuild

echo "=== VERIFICACIÓN POST-REBUILD ==="
echo "Fecha: $(date)"
echo ""

echo "1. Verificando contenedores activos:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "2. Verificando backend - endpoint templates:"
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:3001/api/admin/templates
echo ""

echo "3. Verificando backend - endpoint device template:"
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:3001/api/admin/templates/device/TEST-123
echo ""

echo "4. Verificando frontend disponible:"
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:3000
echo ""

echo "5. Verificando logs del frontend (últimas 10 líneas):"
docker logs world_talents_frontend --tail 10
echo ""

echo "=== VERIFICACIÓN COMPLETADA ==="
