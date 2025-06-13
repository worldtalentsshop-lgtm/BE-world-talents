# ===================================
# 🎯 COMANDOS RÁPIDOS PARA DEPLOY
# Ejecutar desde PowerShell
# ===================================

# Para hacer deploy con tu usuario de Docker Hub:
# .\deploy-dockerhub.ps1 -DockerUsername "tu-usuario" -Version "v1.0.0"

# Ejemplo completo:
# .\deploy-dockerhub.ps1 -DockerUsername "johnsmith" -Version "latest"

# ===================================
# 🔧 PREPARACIÓN INICIAL
# ===================================

# 1. Instalar Docker Desktop
# 2. Crear cuenta en Docker Hub
# 3. Login: docker login
# 4. Ejecutar: .\deploy-dockerhub.ps1 -DockerUsername "tu-usuario"

# ===================================
# 🚀 DEPLOY RÁPIDO
# ===================================

Write-Host "🎯 COMANDOS DE DEPLOY DISPONIBLES:" -ForegroundColor Cyan
Write-Host ""
Write-Host "📦 Deploy básico:" -ForegroundColor Yellow
Write-Host "   .\deploy-dockerhub.ps1 -DockerUsername 'tu-usuario'" -ForegroundColor White
Write-Host ""
Write-Host "🏷️  Deploy con versión:" -ForegroundColor Yellow  
Write-Host "   .\deploy-dockerhub.ps1 -DockerUsername 'tu-usuario' -Version 'v1.0.0'" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Comandos útiles:" -ForegroundColor Yellow
Write-Host "   docker login                    # Login en Docker Hub" -ForegroundColor White
Write-Host "   docker images                   # Ver imágenes locales" -ForegroundColor White
Write-Host "   docker system prune -f          # Limpiar Docker" -ForegroundColor White
Write-Host ""
Write-Host "📚 Ver guía completa: DEPLOY-RENDER.md" -ForegroundColor Green
