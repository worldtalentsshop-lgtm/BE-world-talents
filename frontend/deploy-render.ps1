# ===================================
# 🚀 DEPLOY FRONTEND PARA RENDER (Windows)
# Usa Dockerfile optimizado para permisos
# ===================================

Write-Host "🐳 Building optimized Docker image for Render..." -ForegroundColor Green

# Variables
$IMAGE_NAME = "worldtalent/world-talents-frontend"
$TAG = "render-optimized"
$DOCKERFILE = "Dockerfile.prod.render"

# Verificar que el Dockerfile existe
if (-not (Test-Path $DOCKERFILE)) {
    Write-Host "❌ Error: $DOCKERFILE no encontrado" -ForegroundColor Red
    exit 1
}

# Build de la imagen
Write-Host "📦 Building Docker image..." -ForegroundColor Yellow
docker build -f $DOCKERFILE -t "${IMAGE_NAME}:${TAG}" .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

# Tag como latest también
docker tag "${IMAGE_NAME}:${TAG}" "${IMAGE_NAME}:latest"

Write-Host "✅ Build completed successfully!" -ForegroundColor Green

# Push a Docker Hub
Write-Host "📤 Pushing to Docker Hub..." -ForegroundColor Yellow
docker push "${IMAGE_NAME}:${TAG}"
docker push "${IMAGE_NAME}:latest"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Push failed!" -ForegroundColor Red
    exit 1
}

Write-Host "🎉 Deploy completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. Go to your Render dashboard"
Write-Host "2. Update your service to use: ${IMAGE_NAME}:${TAG}"
Write-Host "3. Redeploy the service"
Write-Host ""
Write-Host "🔍 Image details:" -ForegroundColor Cyan
Write-Host "   Repository: ${IMAGE_NAME}"
Write-Host "   Tag: ${TAG}"
Write-Host "   Latest: ${IMAGE_NAME}:latest"