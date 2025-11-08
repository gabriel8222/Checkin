# Script para parar todos os microservicos
# Execute: .\stop-all.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Parando todos os microservicos" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Portas dos servicos
$portas = @(3001, 3002, 3003, 3004, 3005, 3006, 8081)

$processosEncontrados = 0

foreach ($porta in $portas) {
    $conexoes = Get-NetTCPConnection -LocalPort $porta -ErrorAction SilentlyContinue
    
    if ($conexoes) {
        foreach ($conexao in $conexoes) {
            $processo = Get-Process -Id $conexao.OwningProcess -ErrorAction SilentlyContinue
            if ($processo) {
                Write-Host "Encerrando processo na porta $porta (PID: $($processo.Id), Nome: $($processo.ProcessName))..." -ForegroundColor Yellow
                try {
                    Stop-Process -Id $processo.Id -Force -ErrorAction SilentlyContinue
                    Write-Host "[OK] Processo $($processo.Id) encerrado" -ForegroundColor Green
                    $processosEncontrados++
                } catch {
                    Write-Host "[ERRO] Nao foi possivel encerrar o processo $($processo.Id): $_" -ForegroundColor Red
                }
            }
        }
    }
}

# Para jobs do PowerShell em background
$jobs = Get-Job -ErrorAction SilentlyContinue
if ($jobs) {
    Write-Host ""
    Write-Host "Encerrando jobs do PowerShell..." -ForegroundColor Yellow
    foreach ($job in $jobs) {
        Write-Host "Parando job $($job.Id) ($($job.Name))..." -ForegroundColor Yellow
        Stop-Job -Id $job.Id -ErrorAction SilentlyContinue
        Remove-Job -Id $job.Id -ErrorAction SilentlyContinue
        $processosEncontrados++
    }
    Write-Host "[OK] Jobs encerrados" -ForegroundColor Green
}

# Procura e mata TODOS os processos Node.js, npm e Expo
Write-Host ""
Write-Host "Encerrando todos os processos Node.js..." -ForegroundColor Yellow
$nodeProcessos = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcessos) {
    foreach ($proc in $nodeProcessos) {
        Write-Host "Encerrando Node.js PID: $($proc.Id)..." -ForegroundColor Yellow
        try {
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
            $processosEncontrados++
            Write-Host "[OK] Node.js PID $($proc.Id) encerrado" -ForegroundColor Green
        } catch {
            Write-Host "[ERRO] Nao foi possivel encerrar Node.js PID $($proc.Id)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "Encerrando todos os processos npm..." -ForegroundColor Yellow
$npmProcessos = Get-Process -Name "npm" -ErrorAction SilentlyContinue
if ($npmProcessos) {
    foreach ($proc in $npmProcessos) {
        Write-Host "Encerrando npm PID: $($proc.Id)..." -ForegroundColor Yellow
        try {
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
            $processosEncontrados++
            Write-Host "[OK] npm PID $($proc.Id) encerrado" -ForegroundColor Green
        } catch {
            Write-Host "[ERRO] Nao foi possivel encerrar npm PID $($proc.Id)" -ForegroundColor Red
        }
    }
}

# Mata processos do PowerShell que possam estar rodando os servicos
Write-Host ""
Write-Host "Encerrando processos PowerShell relacionados..." -ForegroundColor Yellow
$powershellProcs = Get-Process -Name "powershell" -ErrorAction SilentlyContinue | Where-Object {
    $_.MainWindowTitle -like "*expo*" -or $_.MainWindowTitle -like "*totem*"
}
if ($powershellProcs) {
    foreach ($proc in $powershellProcs) {
        Write-Host "Encerrando PowerShell PID: $($proc.Id)..." -ForegroundColor Yellow
        try {
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
            $processosEncontrados++
            Write-Host "[OK] PowerShell PID $($proc.Id) encerrado" -ForegroundColor Green
        } catch {
            Write-Host "[ERRO] Nao foi possivel encerrar PowerShell PID $($proc.Id)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Resumo" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

if ($processosEncontrados -gt 0) {
    Write-Host "Total de processos/jobs encerrados: $processosEncontrados" -ForegroundColor Green
} else {
    Write-Host "Nenhum processo encontrado para encerrar." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Aguardando processos terminarem..." -ForegroundColor Cyan
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "Verificando portas..." -ForegroundColor Cyan
$portasAindaOcupadas = @()
foreach ($porta in $portas) {
    $conexao = Get-NetTCPConnection -LocalPort $porta -ErrorAction SilentlyContinue
    if ($conexao) {
        $proc = Get-Process -Id $conexao.OwningProcess -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "[AVISO] Porta $porta ainda esta em uso por PID: $($proc.Id) ($($proc.ProcessName))" -ForegroundColor Yellow
            Write-Host "Tentando encerrar forçadamente..." -ForegroundColor Yellow
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 500
            $portasAindaOcupadas += $porta
        } else {
            Write-Host "[OK] Porta $porta livre" -ForegroundColor Green
        }
    } else {
        Write-Host "[OK] Porta $porta livre" -ForegroundColor Green
    }
}

Write-Host ""
if ($portasAindaOcupadas.Count -eq 0) {
    Write-Host "[OK] Todas as portas estao livres" -ForegroundColor Green
} else {
    Write-Host "[AVISO] Algumas portas ainda estao ocupadas: $($portasAindaOcupadas -join ', ')" -ForegroundColor Yellow
    Write-Host "[INFO] Tente executar novamente ou feche manualmente os processos" -ForegroundColor Yellow
}

