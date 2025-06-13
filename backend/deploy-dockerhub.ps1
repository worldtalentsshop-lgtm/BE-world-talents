# ===================================
# 🚀 SCRIPT DE DEPLOY A DOCKER HUB (Windows)
# PowerShell version
# ===================================

param(
    [string]$DockerUsername = "tu-usuario-dockerhub",
    [string]$Version = "latest"
)

$ImageName = "world-talents-backend"
$FullImageName = "$DockerUsername/$ImageName`:$Version"

Write-Host "🐳 === BUILD Y DEPLOY A DOCKER HUB ===" -ForegroundColor Cyan
Write-Host "📦 Imagen: $FullImageName" -ForegroundColor Yellow
Write-Host "======================================" -ForegroundColor Cyan

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "Dockerfile.prod")) {
    Write-Host "❌ Error: No se encuentra Dockerfile.prod" -ForegroundColor Red
    Write-Host "   Ejecuta este script desde el directorio backend/" -ForegroundColor Red
    exit 1
}

# Verificar Docker
try {
    docker --version | Out-Null
} catch {
    Write-Host "❌ Error: Docker no está instalado o no está en PATH" -ForegroundColor Red
    exit 1
}

# Build de la imagen
Write-Host "🔨 Construyendo imagen..." -ForegroundColor Green
docker build -f Dockerfile.prod -t $FullImageName .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error en build de imagen" -ForegroundColor Red
    exit 1
}

# Verificar login en Docker Hub
Write-Host "🔑 Verificando login en Docker Hub..." -ForegroundColor Green
$loginCheck = docker info 2>$null | Select-String "Username"
if (-not $loginCheck) {
    Write-Host "⚠️  No estás logueado en Docker Hub" -ForegroundColor Yellow
    $response = Read-Host "¿Quieres hacer login ahora? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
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

# Push a Docker Hub
Write-Host "📤 Enviando imagen a Docker Hub..." -ForegroundColor Green
docker push $FullImageName

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error al hacer push" -ForegroundColor Red
    exit 1
}

# Información final
$imageInfo = docker images $FullImageName --format "table {{.Size}}" | Select-Object -Skip 1
Write-Host "✅ ¡Deploy completado!" -ForegroundColor Green
Write-Host "📊 Tamaño de imagen: $imageInfo" -ForegroundColor Cyan
Write-Host "🔗 Imagen disponible en: https://hub.docker.com/r/$DockerUsername/$ImageName" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 SIGUIENTE PASO: Configurar en Render" -ForegroundColor Yellow
Write-Host "   1. Crear Web Service en Render" -ForegroundColor White
Write-Host "   2. Usar imagen: $FullImageName" -ForegroundColor White
Write-Host "   3. Configurar variables de entorno según .env.template" -ForegroundColor White
Write-Host "   4. Configurar puerto: 3001" -ForegroundColor White
Write-Host "======================================" -ForegroundColor Cyan

# Cleanup opcional
$cleanup = Read-Host "¿Eliminar imagen local para ahorrar espacio? (y/n)"
if ($cleanup -eq "y" -or $cleanup -eq "Y") {
    docker rmi $FullImageName
    Write-Host "🗑️  Imagen local eliminada" -ForegroundColor Green
}

Write-Host "🎉 ¡Listo para deploy en Render!" -ForegroundColor Green
