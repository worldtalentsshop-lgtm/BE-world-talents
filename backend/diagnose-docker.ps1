# ===================================
# 🔍 DIAGNÓSTICO DE DOCKER HUB (Windows)
# Verifica configuración y permisos
# ===================================

Write-Host "🔍 === DIAGNÓSTICO DE DOCKER HUB ===" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar login actual
Write-Host "🔑 Usuario actual de Docker:" -ForegroundColor Yellow
try {
    $dockerInfo = docker info 2>$null | Select-String "Username"
    if ($dockerInfo) {
        Write-Host "✅ $dockerInfo" -ForegroundColor Green
    } else {
        Write-Host "❌ No logueado o sin información de usuario" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Error al obtener información de Docker" -ForegroundColor Red
}
Write-Host ""

# Verificar imágenes locales
Write-Host "📦 Imágenes locales disponibles:" -ForegroundColor Yellow
docker images | Select-String "world-talents" | ForEach-Object { 
    Write-Host "✅ $_" -ForegroundColor Green 
}
Write-Host ""

# Verificar configuración de Docker
Write-Host "📋 Configuración de Docker:" -ForegroundColor Yellow
$dockerConfigPath = "$env:USERPROFILE\.docker\config.json"
if (Test-Path $dockerConfigPath) {
    Write-Host "✅ Archivo de configuración existe" -ForegroundColor Green
    $config = Get-Content $dockerConfigPath | ConvertFrom-Json
    if ($config.auths) {
        Write-Host "🏠 Registries configurados:" -ForegroundColor Cyan
        $config.auths | Get-Member -MemberType NoteProperty | ForEach-Object {
            Write-Host "   - $($_.Name)" -ForegroundColor White
        }
    }
} else {
    Write-Host "❌ No hay archivo de configuración" -ForegroundColor Red
}
Write-Host ""

# Verificar conectividad
Write-Host "🌐 Conectividad con Docker Hub:" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "https://index.docker.io/v1/" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Conexión a Docker Hub OK" -ForegroundColor Green
} catch {
    Write-Host "❌ Sin conexión a Docker Hub" -ForegroundColor Red
}
Write-Host ""

Write-Host "🎯 SOLUCIONES PASO A PASO:" -ForegroundColor Yellow
Write-Host "1. docker logout" -ForegroundColor White
Write-Host "2. docker login" -ForegroundColor White  
Write-Host "3. Verificar usuario exacto en hub.docker.com" -ForegroundColor White
Write-Host "4. Crear repositorio público en Docker Hub" -ForegroundColor White
Write-Host "5. Usar nombre exacto: usuario/repositorio:tag" -ForegroundColor White
Write-Host "====================================" -ForegroundColor Cyan
