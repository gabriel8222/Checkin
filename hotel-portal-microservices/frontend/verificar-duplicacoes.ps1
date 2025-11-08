# Script para encontrar arquivos com possível código duplicado

Write-Host "🔍 Procurando arquivos com código duplicado..." -ForegroundColor Cyan
Write-Host ""

$arquivosComProblema = @()

# Procurar por padrões de duplicação comuns
$patterns = @(
    "export class.*\{[\s\S]*export class",  # Classes duplicadas
    "import.*from.*;[\s\S]*import.*from.*;"  # Imports duplicados no final
)

# Arquivos para verificar
$services = Get-ChildItem -Path "src/services" -Filter "*.ts" -Recurse
$stores = Get-ChildItem -Path "src/store" -Filter "*.ts" -Recurse
$hooks = Get-ChildItem -Path "src/hooks" -Filter "*.ts" -Recurse

$allFiles = $services + $stores + $hooks

Write-Host "📁 Verificando $($allFiles.Count) arquivos..." -ForegroundColor Yellow
Write-Host ""

foreach ($file in $allFiles) {
    $content = Get-Content $file.FullName -Raw
    
    # Verificar se há "export const" ou "export class" duplicado
    $exports = [regex]::Matches($content, "export (class|const|function) (\w+)")
    $exportNames = $exports | ForEach-Object { $_.Groups[2].Value }
    $duplicates = $exportNames | Group-Object | Where-Object { $_.Count -gt 1 }
    
    if ($duplicates) {
        Write-Host "❌ $($file.Name)" -ForegroundColor Red
        foreach ($dup in $duplicates) {
            Write-Host "   • Export duplicado: $($dup.Name) ($($dup.Count)x)" -ForegroundColor Gray
        }
        $arquivosComProblema += $file.FullName
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

if ($arquivosComProblema.Count -eq 0) {
    Write-Host "✅ Nenhum arquivo com código duplicado encontrado!" -ForegroundColor Green
} else {
    Write-Host "📊 RESUMO:" -ForegroundColor Cyan
    Write-Host "   Total de arquivos com problema: $($arquivosComProblema.Count)" -ForegroundColor Red
    Write-Host ""
    Write-Host "📝 Arquivos que precisam ser corrigidos:" -ForegroundColor Yellow
    foreach ($arquivo in $arquivosComProblema) {
        $relativePath = $arquivo.Replace((Get-Location).Path + "\", "")
        Write-Host "   • $relativePath" -ForegroundColor Gray
    }
}

Write-Host ""


