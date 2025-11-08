# Script para configurar variaveis de ambiente
Write-Host "Configurando variaveis de ambiente..." -ForegroundColor Green

# Copiar arquivo de exemplo para .env
if (Test-Path "env.example") {
    Copy-Item "env.example" ".env" -Force
    Write-Host "Arquivo .env criado com sucesso!" -ForegroundColor Green
} else {
    Write-Host "Arquivo env.example nao encontrado!" -ForegroundColor Red
    exit 1
}

# Configurar variaveis de ambiente para cada servico
$services = @(
    "auth-service",
    "booking-service", 
    "guest-service",
    "payment-service",
    "notification-service",
    "hotel-management-service",
    "consumption-service",
    "communication-service"
)

foreach ($service in $services) {
    if (Test-Path "$service/.env.example") {
        Copy-Item "$service/.env.example" "$service/.env" -Force
        Write-Host "Configurado .env para $service" -ForegroundColor Green
    } else {
        Write-Host ".env.example nao encontrado para $service" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Configuracao de ambiente concluida!" -ForegroundColor Green
Write-Host "Agora voce pode executar: npm run start:dev" -ForegroundColor Cyan