# Script para fazer commit e push das alterações
# Execute: .\fazer-commit.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  COMMIT E PUSH PARA O GITHUB" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se o Git está configurado
$gitName = git config user.name
$gitEmail = git config user.email

if (-not $gitName -or -not $gitEmail) {
    Write-Host "[AVISO] Git nao esta configurado" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Configurando Git para este repositorio..." -ForegroundColor Cyan
    
    $name = Read-Host "Digite seu nome (para o Git)"
    $email = Read-Host "Digite seu email do GitHub"
    
    if ($name -and $email) {
        git config user.name $name
        git config user.email $email
        Write-Host "[OK] Git configurado!" -ForegroundColor Green
    } else {
        Write-Host "[ERRO] Nome e email sao obrigatorios" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "[OK] Git configurado:" -ForegroundColor Green
    Write-Host "  Nome: $gitName" -ForegroundColor Gray
    Write-Host "  Email: $gitEmail" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Verificando status..." -ForegroundColor Cyan
git status --short

Write-Host ""
$confirm = Read-Host "Deseja fazer commit e push de todas as alteracoes? (S/n)"

if ($confirm -eq "" -or $confirm -eq "S" -or $confirm -eq "s") {
    Write-Host ""
    Write-Host "Fazendo commit..." -ForegroundColor Cyan
    
    $commitMessage = @"
feat: implementação do fluxo completo de check-in/checkout e ajustes de orientação

- Implementado fluxo completo de check-in/checkout no totem
- Adicionado encoding de cartão de chave do quarto (mock)
- Implementado busca e exibição de dados de consumo
- Implementada impressão de nota fiscal detalhada com ESC/POS
- Adicionado modo de teste para reconhecimento facial
- Corrigida orientação da câmera para horizontal (landscape)
- Criados scripts PowerShell para gerenciamento dos microserviços
- Ajustes na configuração Android para compatibilidade com versão 7.1.2
- Corrigidos problemas de dependências e imports no session-service
- Adicionada documentação detalhada dos processos
"@
    
    git commit -m $commitMessage
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "[OK] Commit realizado com sucesso!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Fazendo push para o GitHub..." -ForegroundColor Cyan
        
        git push origin main
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "[OK] Push realizado com sucesso!" -ForegroundColor Green
        } else {
            Write-Host ""
            Write-Host "[ERRO] Falha ao fazer push. Verifique a conexao e as credenciais do GitHub." -ForegroundColor Red
        }
    } else {
        Write-Host ""
        Write-Host "[ERRO] Falha ao fazer commit. Verifique os erros acima." -ForegroundColor Red
    }
} else {
    Write-Host ""
    Write-Host "Commit cancelado." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Para fazer manualmente:" -ForegroundColor Cyan
    Write-Host "  git commit -m 'sua mensagem'" -ForegroundColor White
    Write-Host "  git push origin main" -ForegroundColor White
}

