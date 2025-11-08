# Script para adicionar Node.js, npm e pnpm ao PATH do sistema permanentemente
Write-Host "Adicionando Node.js, npm e pnpm ao PATH do sistema..." -ForegroundColor Green

# Caminho do Node.js
$nodePath = "C:\Program Files\nodejs"

# Verificar se o Node.js está instalado
if (Test-Path $nodePath) {
    Write-Host "✅ Node.js encontrado em: $nodePath" -ForegroundColor Green
    
    # Obter o PATH atual do sistema
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "Machine")
    
    # Verificar se já está no PATH
    if ($currentPath -notlike "*$nodePath*") {
        Write-Host "Adicionando ao PATH do sistema..." -ForegroundColor Yellow
        
        # Adicionar ao PATH do sistema
        $newPath = $currentPath + ";" + $nodePath
        [Environment]::SetEnvironmentVariable("PATH", $newPath, "Machine")
        
        Write-Host "✅ Node.js adicionado ao PATH do sistema!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Node.js já está no PATH do sistema" -ForegroundColor Yellow
    }
    
    # Verificar se o pnpm está instalado globalmente
    try {
        & "$nodePath\npm.cmd" list -g pnpm | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ pnpm já está instalado globalmente" -ForegroundColor Green
        } else {
            Write-Host "Instalando pnpm globalmente..." -ForegroundColor Yellow
            & "$nodePath\npm.cmd" install -g pnpm
            Write-Host "✅ pnpm instalado com sucesso!" -ForegroundColor Green
        }
    } catch {
        Write-Host "❌ Erro ao verificar/instalar pnpm" -ForegroundColor Red
    }
    
} else {
    Write-Host "❌ Node.js não encontrado em $nodePath" -ForegroundColor Red
    Write-Host "Por favor, reinstale o Node.js primeiro" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔄 Para aplicar as mudanças, você precisa:" -ForegroundColor Yellow
Write-Host "1. Fechar e reabrir o PowerShell" -ForegroundColor Yellow
Write-Host "2. Ou executar: refreshenv" -ForegroundColor Yellow
Write-Host "3. Ou reiniciar o computador" -ForegroundColor Yellow
Write-Host ""
Write-Host "Depois disso, execute:" -ForegroundColor Green
Write-Host "node --version" -ForegroundColor Green
Write-Host "npm --version" -ForegroundColor Green
Write-Host "pnpm --version" -ForegroundColor Green



