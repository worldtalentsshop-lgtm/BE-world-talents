# ===================================
# 🚀 SCRIPT DE DEPLOY FRONTEND A DOCKER HUB (PowerShell)
# Automatiza build y push de imagen React
# ===================================

param(
    [string]$Version = "latest",
    [string]$DockerUsername = "worldtalent"
)

$ErrorActionPreference = "Stop"

# Configuración
$IMAGE_NAME = "world-talents-frontend"
$FULL_IMAGE_NAME = "$DockerUsername/$IMAGE_NAME`:$Version"

Write-Host "🐳 === BUILD Y DEPLOY FRONTEND A DOCKER HUB ===" -ForegroundColor Cyan
Write-Host "📦 Imagen: $FULL_IMAGE_NAME" -ForegroundColor White
Write-Host "🎯 Tipo: React SPA optimizada con Nginx" -ForegroundColor White
Write-Host "===============================================" -ForegroundColor Cyan

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "Dockerfile.prod")) {
    Write-Host "❌ Error: No se encuentra Dockerfile.prod" -ForegroundColor Red
    Write-Host "   Ejecuta este script desde el directorio frontend/" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: No se encuentra package.json" -ForegroundColor Red
    Write-Host "   Ejecuta este script desde el directorio frontend/" -ForegroundColor Yellow
    exit 1
}

# Verificar Docker
try {
    $dockerInfo = docker info 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker no está corriendo"
    }
} catch {
    Write-Host "❌ Error: Docker no está disponible o no está corriendo" -ForegroundColor Red
    Write-Host "   Inicia Docker Desktop y vuelve a intentar" -ForegroundColor Yellow
    exit 1
}

# Verificar login en Docker Hub
Write-Host "🔑 Verificando login en Docker Hub..." -ForegroundColor Blue
if (-not ($dockerInfo -match "Username")) {
    Write-Host "⚠️  No estás logueado en Docker Hub" -ForegroundColor Yellow
    $login = Read-Host "¿Quieres hacer login ahora? (y/n)"
    if ($login -eq "y" -or $login -eq "Y") {
        docker login
        if ($LASTEXITCODE -ne 0) {
            Write-Host "❌ Error en login" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "❌ Login requerido para continuar" -ForegroundColor Red
        exit 1
    }
}

# Mostrar información del build
Write-Host "📋 Información del build:" -ForegroundColor Green
try {
    $nodeVersion = node --version 2>$null
    Write-Host "   • Node.js: $nodeVersion" -ForegroundColor White
} catch {
    Write-Host "   • Node.js: No instalado" -ForegroundColor Yellow
}

try {
    $npmVersion = npm --version 2>$null
    Write-Host "   • NPM: $npmVersion" -ForegroundColor White
} catch {
    Write-Host "   • NPM: No instalado" -ForegroundColor Yellow
}

$packageJson = Get-Content "package.json" | ConvertFrom-Json
Write-Host "   • React App: $($packageJson.name)" -ForegroundColor White
Write-Host ""

# Build de la imagen
Write-Host "🔨 Construyendo imagen React (multi-stage build)..." -ForegroundColor Blue
Write-Host "   Etapa 1: Build de React con Node.js" -ForegroundColor Gray
Write-Host "   Etapa 2: Servir con Nginx" -ForegroundColor Gray
docker build -f Dockerfile.prod -t $FULL_IMAGE_NAME .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error en build de imagen" -ForegroundColor Red
    exit 1
}

# Verificar que la imagen se construyó
$imageExists = docker images --format "table {{.Repository}}:{{.Tag}}" | Select-String $FULL_IMAGE_NAME
if (-not $imageExists) {
    Write-Host "❌ Error: La imagen no se construyó correctamente" -ForegroundColor Red
    exit 1
}

# Optimizar imagen
Write-Host "⚡ Optimizando imagen..." -ForegroundColor Blue
docker image prune -f | Out-Null

# Test rápido de la imagen
Write-Host "🧪 Test rápido de la imagen..." -ForegroundColor Blue
$containerId = docker run -d -p 3333:3000 $FULL_IMAGE_NAME
Start-Sleep -Seconds 5

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3333/health" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Test básico: OK" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Test básico falló (continuando...)" -ForegroundColor Yellow
}

docker stop $containerId | Out-Null
docker rm $containerId | Out-Null

# Push a Docker Hub
Write-Host "📤 Enviando imagen a Docker Hub..." -ForegroundColor Blue
docker push $FULL_IMAGE_NAME

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error en push a Docker Hub" -ForegroundColor Red
    exit 1
}

# Información final
$imageInfo = docker images --format "table {{.Size}}`t{{.ID}}" $FULL_IMAGE_NAME | Select-Object -Skip 1
$imageSize, $imageId = $imageInfo -split "`t"

Write-Host "✅ ¡Deploy de frontend completado!" -ForegroundColor Green
Write-Host "📊 Información de la imagen:" -ForegroundColor Cyan
Write-Host "   • Tamaño: $imageSize" -ForegroundColor White
Write-Host "   • ID: $imageId" -ForegroundColor White
Write-Host "   • Arquitectura: Multi-stage (React build + Nginx)" -ForegroundColor White
Write-Host "🔗 Imagen disponible en: https://hub.docker.com/r/$DockerUsername/$IMAGE_NAME" -ForegroundColor Blue
Write-Host ""
Write-Host "🎯 SIGUIENTE PASO: Configurar en Render" -ForegroundColor Yellow
Write-Host "   1. Crear Web Service en Render" -ForegroundColor White
Write-Host "   2. Usar imagen: $FULL_IMAGE_NAME" -ForegroundColor White
Write-Host "   3. Configurar puerto: 3000" -ForegroundColor White
Write-Host "   4. Variables de entorno:" -ForegroundColor White
Write-Host "      - NODE_ENV=production" -ForegroundColor Gray
Write-Host "      - REACT_APP_API_URL=https://tu-backend.onrender.com" -ForegroundColor Gray
Write-Host "   5. Health check: /health" -ForegroundColor White
Write-Host "=======================================" -ForegroundColor Cyan

# Cleanup opcional
$cleanup = Read-Host "¿Eliminar imagen local para ahorrar espacio? (y/n)"
if ($cleanup -eq "y" -or $cleanup -eq "Y") {
    docker rmi $FULL_IMAGE_NAME
    Write-Host "🗑️  Imagen local eliminada" -ForegroundColor Green
}

Write-Host "🎉 ¡Frontend listo para deploy en Render!" -ForegroundColor Green
Write-Host "📝 Recuerda configurar REACT_APP_API_URL en Render" -ForegroundColor Yellow