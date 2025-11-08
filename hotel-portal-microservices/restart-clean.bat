@echo off
echo ========================================
echo   Limpando e Reiniciando Servicos
echo ========================================
echo.

echo [1/3] Parando todos os processos Node.js...
taskkill /f /im node.exe 2>nul
echo.

echo [2/3] Aguardando 5 segundos...
timeout /t 5 /nobreak >nul
echo.

echo [3/3] Iniciando servicos...
npm run start:dev
echo.

echo Servicos iniciados!
echo.
echo URLs:
echo - Gateway: http://localhost:3000
echo - Auth Service: http://localhost:4001
echo - Frontend: http://localhost:3002
echo.
pause


