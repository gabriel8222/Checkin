# Script para verificar status dos servicos
# Autor: CheckIn Express Team

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Verificando Status dos Servicos" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$servicos = @(
    @{Nome="Auth Service"; Porta=4001},
    @{Nome="Booking Service"; Porta=4002},
    @{Nome="Guest Service"; Porta=4003},
    @{Nome="Financial Service"; Porta=4004},
    @{Nome="Notification Service"; Porta=4005},
    @{Nome="Hotel Management Service"; Porta=4006},
    @{Nome="Consumption Service"; Porta=4007},
    @{Nome="Communication Service"; Porta=4008},
    @{Nome="Session Service (Totem)"; Porta=5001},
    @{Nome="Validation Service (Totem)"; Porta=5002},
    @{Nome="Facial Service (Totem)"; Porta=5003}
)

$servicosAtivos = 0
$servicosInativos = 0

foreach ($servico in $servicos) {
    $conexao = Get-NetTCPConnection -LocalPort $servico.Porta -ErrorAction SilentlyContinue
    
    if ($conexao) {
        Write-Host "[OK]" -ForegroundColor Green -NoNewline
        Write-Host " $($servico.Nome) - Porta $($servico.Porta) - ATIVO" -ForegroundColor White
        $servicosAtivos++
    } else {
        Write-Host "[X]" -ForegroundColor Red -NoNewline
        Write-Host " $($servico.Nome) - Porta $($servico.Porta) - INATIVO" -ForegroundColor Gray
        $servicosInativos++
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Resumo:" -ForegroundColor Cyan
Write-Host "  Ativos: $servicosAtivos" -ForegroundColor Green
Write-Host "  Inativos: $servicosInativos" -ForegroundColor Red
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

if ($servicosInativos -gt 0) {
    Write-Host "ATENCAO: Alguns servicos nao estao rodando!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Para iniciar todos os servicos:" -ForegroundColor White
    Write-Host "  .\start-all-single-terminal.ps1" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Ou iniciar individualmente:" -ForegroundColor White
    Write-Host "  cd hotel-portal-microservices/hotel-management-service" -ForegroundColor Cyan
    Write-Host "  npm run start:dev" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "Todos os servicos estao rodando!" -ForegroundColor Green
    Write-Host ""
}


