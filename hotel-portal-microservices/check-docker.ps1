# Script para verificar se Docker está rodando
Write-Host "🐳 Verificando Docker..." -ForegroundColor Green

try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker detectado: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker não encontrado!" -ForegroundColor Red
    Write-Host "💡 Instale Docker Desktop primeiro: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

try {
    $dockerInfo = docker info 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Docker está rodando!" -ForegroundColor Green
        return $true
    } else {
        Write-Host "❌ Docker não está rodando!" -ForegroundColor Red
        Write-Host "💡 Inicie o Docker Desktop primeiro" -ForegroundColor Yellow
        return $false
    }
} catch {
    Write-Host "❌ Erro ao verificar Docker!" -ForegroundColor Red
    Write-Host "💡 Verifique se o Docker Desktop está instalado e rodando" -ForegroundColor Yellow
    return $false
}