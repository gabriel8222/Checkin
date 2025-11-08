# ========================================
# CheckIn Express - Parar Todos os Servicos
# ========================================

Write-Host "Parando todos os servicos Node.js..." -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red

# Listar processos Node antes de parar
Write-Host "`nProcessos Node.js rodando:" -ForegroundColor Yellow
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Select-Object Id, ProcessName, @{Name="CPU";Expression={$_.CPU}}, @{Name="Memory(MB)";Expression={[math]::Round($_.WorkingSet64 / 1MB, 2)}} | Format-Table
    
    Write-Host "`nDeseja realmente parar todos os processos Node.js? (S/N)" -ForegroundColor Yellow
    $response = Read-Host
    
    if ($response -eq "S" -or $response -eq "s") {
        Write-Host "`nParando processos..." -ForegroundColor Cyan
        Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
        Start-Sleep -Seconds 2
        
        # Verificar se ainda tem algum rodando
        $remaining = Get-Process node -ErrorAction SilentlyContinue
        if ($remaining) {
            Write-Host "   AVISO - Alguns processos nao foram encerrados" -ForegroundColor Yellow
            Write-Host "   Tentando novamente..." -ForegroundColor Yellow
            Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
        } else {
            Write-Host "   OK - Todos os processos Node.js foram encerrados" -ForegroundColor Green
        }
    } else {
        Write-Host "   Operacao cancelada" -ForegroundColor Yellow
        exit 0
    }
} else {
    Write-Host "   Nenhum processo Node.js rodando" -ForegroundColor Cyan
}

Write-Host "`n========================================" -ForegroundColor Red
Write-Host "Servicos parados!" -ForegroundColor Green
Write-Host "`nPara parar tambem os containers Docker:" -ForegroundColor Yellow
Write-Host "   docker-compose -f docker-compose.integrated.yml down" -ForegroundColor White
Write-Host "`nPara reiniciar tudo:" -ForegroundColor Cyan
Write-Host "   .\start-all.ps1" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Red
