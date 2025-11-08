# Script para limpar cache do Next.js e reiniciar

Write-Host "🧹 Limpando cache do Next.js..." -ForegroundColor Cyan
Write-Host ""

# Parar processos na porta 3001 (se houver)
Write-Host "⏹️  Parando processos na porta 3001..." -ForegroundColor Yellow
$processes = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
if ($processes) {
    $processIds = $processes | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($pid in $processIds) {
        Write-Host "   Matando processo PID: $pid" -ForegroundColor Gray
        Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    Write-Host "   ✅ Processos parados" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  Nenhum processo rodando na porta 3001" -ForegroundColor Gray
}

Write-Host ""

# Remover diretórios de cache
Write-Host "🗑️  Removendo diretórios de cache..." -ForegroundColor Yellow

if (Test-Path ".next") {
    Remove-Item -Recurse -Force ".next"
    Write-Host "   ✅ Removido: .next/" -ForegroundColor Green
}

if (Test-Path "node_modules/.cache") {
    Remove-Item -Recurse -Force "node_modules/.cache"
    Write-Host "   ✅ Removido: node_modules/.cache/" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Cache limpo com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Iniciando frontend novamente..." -ForegroundColor Cyan
Write-Host ""

# Iniciar o dev server
npm run dev


