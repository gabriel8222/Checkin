# Script para adicionar Node.js ao PATH do usuário permanentemente
Write-Host "Corrigindo PATH do Node.js permanentemente..." -ForegroundColor Green

# Caminho do Node.js
$nodePath = "C:\Program Files\nodejs"

# Verificar se existe
if (Test-Path $nodePath) {
    Write-Host "✅ Node.js encontrado em: $nodePath" -ForegroundColor Green
    
    # Adicionar ao PATH do usuário (mais fácil que do sistema)
    $userPath = [Environment]::GetEnvironmentVariable("PATH", "User")
    
    if ($userPath -notlike "*$nodePath*") {
        Write-Host "Adicionando ao PATH do usuário..." -ForegroundColor Yellow
        $newUserPath = if ($userPath) { "$userPath;$nodePath" } else { $nodePath }
        [Environment]::SetEnvironmentVariable("PATH", $newUserPath, "User")
        Write-Host "✅ Node.js adicionado ao PATH do usuário!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Node.js já está no PATH do usuário" -ForegroundColor Yellow
    }
    
    # Instalar pnpm se não estiver
    Write-Host "Verificando pnpm..." -ForegroundColor Yellow
    try {
        & "$nodePath\npm.cmd" list -g pnpm 2>$null
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Instalando pnpm..." -ForegroundColor Yellow
            & "$nodePath\npm.cmd" install -g pnpm
            Write-Host "✅ pnpm instalado!" -ForegroundColor Green
        } else {
            Write-Host "✅ pnpm já está instalado" -ForegroundColor Green
        }
    } catch {
        Write-Host "⚠️  Erro ao verificar pnpm, mas continuando..." -ForegroundColor Yellow
    }
    
} else {
    Write-Host "❌ Node.js não encontrado em $nodePath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🎉 PATH configurado com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Yellow
Write-Host "1. Feche e reabra o PowerShell" -ForegroundColor White
Write-Host "2. Teste: node --version" -ForegroundColor White
Write-Host "3. Teste: npm --version" -ForegroundColor White
Write-Host "4. Teste: pnpm --version" -ForegroundColor White
Write-Host ""
Write-Host "Se ainda não funcionar, reinicie o computador." -ForegroundColor Yellow



