# CheckIn Express - Docker Compose Start
# Inicia todos os microservicos em containers

Write-Host "`n=== CheckIn Express - Docker Compose ===" -ForegroundColor Cyan

# Verifica Docker
Write-Host "`nVerificando Docker..." -ForegroundColor Yellow
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue

if (-not $dockerInstalled) {
    Write-Host "ERRO: Docker nao encontrado!" -ForegroundColor Red
    Write-Host "Instale: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

Write-Host "OK: Docker encontrado" -ForegroundColor Green

# Verifica se esta rodando
Write-Host "`nVerificando se Docker esta rodando..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "OK: Docker rodando" -ForegroundColor Green
}
catch {
    Write-Host "ERRO: Docker nao esta rodando" -ForegroundColor Red
    Write-Host "Inicie o Docker Desktop" -ForegroundColor Yellow
    exit 1
}

# Para containers
Write-Host "`nParando containers existentes..." -ForegroundColor Yellow
docker-compose down -v 2>$null

# Limpa recursos
Write-Host "Limpando recursos..." -ForegroundColor Yellow
docker system prune -f 2>$null

# Inicia servicos
Write-Host "`nIniciando todos os servicos..." -ForegroundColor Cyan
Write-Host "Aguarde... Pode levar alguns minutos" -ForegroundColor Yellow
Write-Host ""

docker-compose up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n=== SUCESSO ===" -ForegroundColor Green
    Write-Host "Todos os servicos foram iniciados!" -ForegroundColor Green
    
    Write-Host "`n=== WEB PORTAL ===" -ForegroundColor Yellow
    Write-Host "Gateway:         http://localhost:3000"
    Write-Host "Frontend:        http://localhost:3001"
    Write-Host "Auth Service:    http://localhost:4001"
    Write-Host "Booking Service: http://localhost:4002"
    Write-Host "Guest Service:   http://localhost:4003"
    
    Write-Host "`n=== TOTEM MODULE ===" -ForegroundColor Yellow
    Write-Host "Session Service: http://localhost:5001"
    Write-Host "Validation Svc:  http://localhost:5002"
    Write-Host "Facial Service:  http://localhost:5003"
    Write-Host "Kong Gateway:    http://localhost:8000"
    
    Write-Host "`n=== PYTHON ===" -ForegroundColor Yellow
    Write-Host "Facial Service:  http://localhost:8000"
    
    Write-Host "`n=== COMANDOS UTEIS ===" -ForegroundColor Yellow
    Write-Host "Ver status:   docker-compose ps"
    Write-Host "Ver logs:     docker-compose logs -f [service]"
    Write-Host "Parar tudo:   docker-compose down"
    
    Write-Host "`n=== STATUS DOS CONTAINERS ===" -ForegroundColor Cyan
    docker-compose ps
    
}
else {
    Write-Host "`n=== ERRO ===" -ForegroundColor Red
    Write-Host "Falha ao iniciar servicos" -ForegroundColor Red
    Write-Host "Ver logs: docker-compose logs" -ForegroundColor Yellow
    exit 1
}

Write-Host "`nSistema pronto!" -ForegroundColor Green
Write-Host ""
