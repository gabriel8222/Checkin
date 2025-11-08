# Script para configurar URL da API do totem
# Detecta automaticamente o IP da máquina na rede local

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Configurador de URL da API - Totem" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Detectar IP local
Write-Host "Detectando IP local da maquina..." -ForegroundColor Yellow

# Usar ipconfig para detectar IP (mais confiável)
$ipconfigOutput = ipconfig | Select-String -Pattern "IPv4" | ForEach-Object { $_.Line }

$ips = @()
foreach ($line in $ipconfigOutput) {
    if ($line -match "(\d+\.\d+\.\d+\.\d+)") {
        $ip = $matches[1]
        # Ignorar localhost e link-local
        if ($ip -notlike "127.*" -and $ip -notlike "169.254.*") {
            $ips += $ip
        }
    }
}

Write-Host "IPs encontrados:" -ForegroundColor Yellow
$ips | ForEach-Object { Write-Host "  - $_" -ForegroundColor Gray }

# Priorizar IPs de rede local (192.168.x.x ou 10.x.x.x)
$localNetworkIPs = @()
foreach ($ip in $ips) {
    if ($ip -like "192.168.*" -or $ip -like "10.*") {
        $localNetworkIPs += $ip
    }
}

if ($localNetworkIPs.Count -gt 0) {
    $localIP = $localNetworkIPs[0]
    Write-Host ""
    Write-Host "IP de rede local selecionado: $localIP" -ForegroundColor Green
} else {
    if ($ips.Count -eq 0) {
        Write-Host ""
        Write-Host "ERRO: Nenhuma rede encontrada!" -ForegroundColor Red
        exit 1
    }
    $localIP = $ips[0]
    Write-Host ""
    Write-Host "IP selecionado (fallback): $localIP" -ForegroundColor Yellow
    Write-Host "NOTA: Se este nao for o IP correto, ajuste manualmente no arquivo .env" -ForegroundColor Yellow
}

Write-Host ""

# Porta do API Gateway (Kong)
$PORT = "8000"
$API_URL = "http://${localIP}:${PORT}"

Write-Host "URL da API configurada: $API_URL" -ForegroundColor Green
Write-Host ""

# Criar/atualizar arquivo .env
$envFile = ".env"
$envContent = @"
# Configuracao automatica gerada em $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
EXPO_PUBLIC_API_BASE_URL=$API_URL
EXPO_PUBLIC_SESSION_SERVICE_URL=$API_URL
EXPO_PUBLIC_WEBSOCKET_URL=$API_URL
"@

$envContent | Out-File -FilePath $envFile -Encoding UTF8 -NoNewline

Write-Host "Arquivo .env criado/atualizado!" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Reiniciar o Metro Bundler (Ctrl+C e depois 'yarn start --reset-cache')" -ForegroundColor Yellow
Write-Host "2. Verificar se o API Gateway está acessível na porta $PORT" -ForegroundColor Yellow
Write-Host "3. Testar a conexão no totem" -ForegroundColor Yellow
Write-Host ""

