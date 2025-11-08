# Script para iniciar todos os microserviços do Hotel Portal
# Execute como administrador se necessário

Write-Host "🏨 Hotel Portal Microservices - Iniciando Sistema Completo" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Green

# Verificar se Node.js está instalado
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js detectado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js não encontrado. Instale Node.js 18+ primeiro." -ForegroundColor Red
    exit 1
}

# Verificar se npm está instalado
try {
    $npmVersion = npm --version
    Write-Host "✅ npm detectado: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm não encontrado. Instale npm primeiro." -ForegroundColor Red
    exit 1
}

Write-Host "`n🔧 Verificando dependências..." -ForegroundColor Yellow

# Verificar se concurrently está instalado
try {
    $concurrentlyVersion = npm list concurrently --depth=0
    Write-Host "✅ concurrently detectado" -ForegroundColor Green
} catch {
    Write-Host "📦 Instalando concurrently..." -ForegroundColor Yellow
    npm install concurrently --save-dev
}

Write-Host "`n🚀 Iniciando todos os microserviços..." -ForegroundColor Cyan
Write-Host "⏳ Aguarde alguns segundos para todos os serviços iniciarem..." -ForegroundColor Yellow

# Iniciar todos os microserviços usando o comando do package.json
try {
    npm run dev
} catch {
    Write-Host "`n❌ Erro ao iniciar os microserviços!" -ForegroundColor Red
    Write-Host "💡 Verifique se todas as dependências estão instaladas:" -ForegroundColor Yellow
    Write-Host "   npm run install:all" -ForegroundColor White
    exit 1
}

Write-Host "`n✅ Todos os microserviços iniciados com sucesso!" -ForegroundColor Green
Write-Host "`n🌐 URLs dos Serviços:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "   Gateway API: http://localhost:3000" -ForegroundColor White
Write-Host "   Gateway Docs: http://localhost:3000/api/docs" -ForegroundColor White
Write-Host "`n🔍 Para verificar status dos serviços:" -ForegroundColor Yellow
Write-Host "   npm run status" -ForegroundColor White
Write-Host "`n🛑 Para parar todos os serviços: Ctrl+C" -ForegroundColor Red


