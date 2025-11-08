# Script para verificar se o PostgreSQL esta rodando
# Execute: .\check-postgres.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Verificando PostgreSQL" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Verifica servico PostgreSQL
Write-Host "1. Servico PostgreSQL..." -ForegroundColor Yellow
$servicoPostgres = Get-Service -Name "*postgres*" -ErrorAction SilentlyContinue
if ($servicoPostgres) {
    foreach ($svc in $servicoPostgres) {
        $statusColor = if ($svc.Status -eq 'Running') { 'Green' } else { 'Red' }
        Write-Host "   [$($svc.Status)] $($svc.Name)" -ForegroundColor $statusColor
    }
} else {
    Write-Host "   [AVISO] Nenhum servico PostgreSQL encontrado" -ForegroundColor Yellow
}

Write-Host ""

# Verifica porta 5432
Write-Host "2. Porta 5432..." -ForegroundColor Yellow
$porta5432 = Get-NetTCPConnection -LocalPort 5432 -ErrorAction SilentlyContinue
if ($porta5432) {
    $proc = Get-Process -Id $porta5432.OwningProcess -ErrorAction SilentlyContinue
    Write-Host "   [OK] Porta 5432 esta em uso" -ForegroundColor Green
    if ($proc) {
        Write-Host "   Processo: $($proc.Name) (PID: $($porta5432.OwningProcess))" -ForegroundColor Cyan
    }
} else {
    Write-Host "   [ERRO] Porta 5432 nao esta em uso" -ForegroundColor Red
    Write-Host "   PostgreSQL pode nao estar rodando" -ForegroundColor Red
}

Write-Host ""

# Verifica processos
Write-Host "3. Processos PostgreSQL..." -ForegroundColor Yellow
$procsPostgres = Get-Process -Name "*postgres*" -ErrorAction SilentlyContinue
if ($procsPostgres) {
    Write-Host "   [OK] Encontrados $($procsPostgres.Count) processo(s) PostgreSQL" -ForegroundColor Green
    foreach ($proc in $procsPostgres | Select-Object -First 5) {
        Write-Host "   - $($proc.Name) (PID: $($proc.Id))" -ForegroundColor Cyan
    }
    if ($procsPostgres.Count -gt 5) {
        Write-Host "   ... e mais $($procsPostgres.Count - 5) processo(s)" -ForegroundColor Cyan
    }
} else {
    Write-Host "   [AVISO] Nenhum processo PostgreSQL encontrado" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan

# Resultado final
if ($servicoPostgres -and ($servicoPostgres | Where-Object { $_.Status -eq 'Running' }) -and $porta5432) {
    Write-Host "[OK] PostgreSQL esta rodando corretamente!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "[ERRO] PostgreSQL pode nao estar rodando corretamente" -ForegroundColor Red
    Write-Host ""
    Write-Host "Para iniciar o PostgreSQL:" -ForegroundColor Yellow
    Write-Host "  Start-Service postgresql-x64-17" -ForegroundColor White
    exit 1
}

