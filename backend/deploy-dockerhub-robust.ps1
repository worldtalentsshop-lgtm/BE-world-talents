# ===================================
# 🐳 BUILD Y DEPLOY A DOCKER HUB - VERSIÓN ROBUSTA (PowerShell)
# Con validaciones pre-build
# ===================================

param(
    [string]$DockerUsername = "worldtalent"
)

$IMAGE_NAME = "world-talents-backend"
$TAG = "latest"
$FULL_IMAGE_NAME = "$DockerUsername/$IMAGE_NAME`:$TAG"

Write-Host "🐳 === BUILD Y DEPLOY A DOCKER HUB (ROBUSTO) ===" -ForegroundColor Cyan
Write-Host "📦 Imagen: $FULL_IMAGE_NAME" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan

# 🔍 VALIDACIONES PRE-BUILD
Write-Host "🔍 Ejecutando validaciones pre-build..." -ForegroundColor Yellow

# Verificar archivos críticos
Write-Host "📋 Verificando archivos críticos..." -ForegroundColor Cyan
$CRITICAL_FILES = @(
    "Dockerfile.prod",
    "package.json", 
    "src/index.js",
    "start-render.sh",
    "validate-env.js"
)

$MISSING_FILES = @()
foreach ($file in $CRITICAL_FILES) {
    if (Test-Path $file) {
        Write-Host "✅ $file - OK" -ForegroundColor Green
    } else {
        $MISSING_FILES += $file
        Write-Host "❌ $file - FALTANTE" -ForegroundColor Red
    }
}

if ($MISSING_FILES.Count -gt 0) {
    Write-Host "❌ Archivos críticos faltantes:" -ForegroundColor Red
    $MISSING_FILES | ForEach-Object { Write-Host "   - $_" -ForegroundColor Red }
    exit 1
}

# Verificar archivos opcionales de debug
Write-Host "📋 Verificando archivos de debug opcionales..." -ForegroundColor Cyan
$OPTIONAL_FILES = @(
    "debug-env-runtime.js",
    "test-external-db.js"
)

foreach ($file in $OPTIONAL_FILES) {
    if (Test-Path $file) {
        Write-Host "✅ $file - Disponible" -ForegroundColor Green
    } else {
        Write-Host "⚠️  $file - No encontrado (opcional)" -ForegroundColor Yellow
    }
}

Write-Host "✅ Todas las validaciones pre-build pasaron!" -ForegroundColor Green
Write-Host ""

# 🔑 VERIFICAR LOGIN
Write-Host "🔑 Verificando login en Docker Hub..." -ForegroundColor Yellow
try {
    $dockerInfo = docker info 2>$null | Select-String "Username"
    if ($dockerInfo) {
        $currentUser = ($dockerInfo -split " ")[1]
        Write-Host "✅ Logueado como: $currentUser" -ForegroundColor Green
        
        if ($currentUser -ne $DockerUsername) {
            Write-Host "⚠️  Usuario actual ($currentUser) diferente al target ($DockerUsername)" -ForegroundColor Yellow
            $continue = Read-Host "¿Continuar de todos modos? (y/n)"
            if ($continue -notmatch "^[Yy]$") {
                Write-Host "❌ Deploy cancelado" -ForegroundColor Red
                exit 1
            }
        }
    } else {
        Write-Host "⚠️  No estás logueado en Docker Hub" -ForegroundColor Yellow
        Write-Host "   Ejecuta: docker login" -ForegroundColor White
        $login = Read-Host "¿Quieres hacer login ahora? (y/n)"
        if ($login -match "^[Yy]$") {
            docker login
            if ($LASTEXITCODE -ne 0) {
                Write-Host "❌ Login falló" -ForegroundColor Red
                exit 1
            }
        } else {
            Write-Host "❌ Se requiere login para continuar" -ForegroundColor Red
            exit 1
        }
    }
} catch {
    Write-Host "❌ Error al verificar login: $_" -ForegroundColor Red
    exit 1
}

# 🔨 BUILD
Write-Host "🔨 Construyendo imagen..." -ForegroundColor Yellow
Write-Host "📋 Comando: docker build -f Dockerfile.prod -t $FULL_IMAGE_NAME ." -ForegroundColor Cyan

docker build -f Dockerfile.prod -t $FULL_IMAGE_NAME .
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Imagen construida exitosamente!" -ForegroundColor Green
} else {
    Write-Host "❌ Error durante la construcción" -ForegroundColor Red
    exit 1
}

# 📦 PUSH
Write-Host "📦 Subiendo imagen a Docker Hub..." -ForegroundColor Yellow
Write-Host "📋 Comando: docker push $FULL_IMAGE_NAME" -ForegroundColor Cyan

docker push $FULL_IMAGE_NAME
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Imagen subida exitosamente!" -ForegroundColor Green
} else {
    Write-Host "❌ Error durante el push" -ForegroundColor Red
    exit 1
}

# 🎉 SUCCESS
Write-Host ""
Write-Host "🎉 ¡DEPLOY COMPLETADO CON ÉXITO!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📦 Imagen: $FULL_IMAGE_NAME" -ForegroundColor Yellow
Write-Host "🔗 URL: https://hub.docker.com/r/$DockerUsername/$IMAGE_NAME" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Para usar en Render:" -ForegroundColor Yellow
Write-Host "   Image URL: $FULL_IMAGE_NAME" -ForegroundColor White
Write-Host "   Port: 3001" -ForegroundColor White
Write-Host ""
Write-Host "📋 Próximos pasos:" -ForegroundColor Yellow
Write-Host "1. Configurar variables de entorno en Render" -ForegroundColor White
Write-Host "2. Verificar logs de deploy" -ForegroundColor White
Write-Host "3. Probar endpoints" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
