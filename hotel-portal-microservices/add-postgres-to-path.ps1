# Script para adicionar PostgreSQL ao PATH permanentemente
Write-Host "Adicionando PostgreSQL ao PATH..." -ForegroundColor Green

# Caminho do PostgreSQL
$postgresPath = "C:\Program Files\PostgreSQL\17\bin"

# Verificar se o caminho existe
if (Test-Path $postgresPath) {
    Write-Host "PostgreSQL encontrado em: $postgresPath" -ForegroundColor Yellow
    
    # Obter o PATH atual do sistema
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "Machine")
    
    # Verificar se o PostgreSQL já está no PATH
    if ($currentPath -notlike "*$postgresPath*") {
        Write-Host "Adicionando PostgreSQL ao PATH do sistema..." -ForegroundColor Cyan
        
        # Adicionar o PostgreSQL ao PATH do sistema
        $newPath = $currentPath + ";" + $postgresPath
        [Environment]::SetEnvironmentVariable("PATH", $newPath, "Machine")
        
        Write-Host "PostgreSQL adicionado ao PATH com sucesso!" -ForegroundColor Green
        Write-Host "Reinicie o terminal para que as mudanças tenham efeito." -ForegroundColor Yellow
    } else {
        Write-Host "PostgreSQL já está no PATH do sistema." -ForegroundColor Green
    }
    
    # Adicionar também ao PATH da sessão atual
    $env:PATH += ";$postgresPath"
    Write-Host "PostgreSQL adicionado ao PATH da sessão atual." -ForegroundColor Green
    
    # Testar se psql está funcionando
    Write-Host "Testando conexão com PostgreSQL..." -ForegroundColor Cyan
    try {
        $psqlVersion = & "$postgresPath\psql.exe" --version
        Write-Host "PostgreSQL funcionando: $psqlVersion" -ForegroundColor Green
    } catch {
        Write-Host "Erro ao testar PostgreSQL: $($_.Exception.Message)" -ForegroundColor Red
    }
    
} else {
    Write-Host "PostgreSQL não encontrado em: $postgresPath" -ForegroundColor Red
    Write-Host "Verifique se o PostgreSQL está instalado corretamente." -ForegroundColor Yellow
}

Write-Host "Script concluído!" -ForegroundColor Green


