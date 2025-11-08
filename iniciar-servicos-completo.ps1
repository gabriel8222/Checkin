# Script para iniciar TODOS os servicos necessarios para o totem

Write-Host "=================================" -ForegroundColor Cyan
Write-Host "Iniciando Servicos do CheckIn Express" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# 1. Iniciar Servico Python de Reconhecimento Facial
Write-Host "[1/3] Iniciando Facial Validation Service (Python - Porta 8000)..." -ForegroundColor Green
Write-Host ""

$pythonCmd = @"
cd 'C:\Users\Gabriel\Documentos\Checkin-integracao\facial-validation-service'
Write-Host 'Ativando ambiente virtual Python...' -ForegroundColor Yellow
.\venv\Scripts\Activate.ps1
Write-Host 'Iniciando Facial Validation Service...' -ForegroundColor Green
python -m app.main
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $pythonCmd

Start-Sleep -Seconds 2

# 2. Iniciar Session Service (NestJS)
Write-Host "[2/3] Iniciando Session Service (NestJS - Porta 5001)..." -ForegroundColor Green
Write-Host ""

$sessionCmd = @"
cd 'C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\session-service'
Write-Host 'Iniciando Session Service...' -ForegroundColor Green
npm run start:dev
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $sessionCmd

Start-Sleep -Seconds 2

# 3. Iniciar Totem Frontend (Expo)
Write-Host "[3/3] Iniciando Totem Frontend (Expo - Porta 8081)..." -ForegroundColor Green
Write-Host ""

$frontendCmd = @"
cd 'C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\totem-frontend'
Write-Host 'Iniciando Totem Frontend...' -ForegroundColor Green
npx expo start --clear --lan
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "Todos os servicos foram iniciados!" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Aguarde alguns segundos para os servicos iniciarem completamente..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Status dos Servicos:" -ForegroundColor Cyan
Write-Host "  - Python Facial Service: http://localhost:8000" -ForegroundColor White
Write-Host "  - Session Service: http://localhost:5001" -ForegroundColor White
Write-Host "  - Totem Frontend: exp://192.168.0.120:8081" -ForegroundColor White
Write-Host ""
Write-Host "Para testar o reconhecimento facial:" -ForegroundColor Yellow
Write-Host "  1. Abra o totem no Android" -ForegroundColor White
Write-Host "  2. Faca check-in com CPF: 123.456.789-00" -ForegroundColor White
Write-Host "  3. Aguarde 3 segundos para camera iniciar" -ForegroundColor White
Write-Host "  4. Tire a foto" -ForegroundColor White
Write-Host "  5. Aguarde validacao (15-30 segundos)" -ForegroundColor White
Write-Host ""
Write-Host "Pressione qualquer tecla para sair..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
