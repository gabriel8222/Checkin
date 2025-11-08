@echo off
echo ========================================
echo   Iniciando com Banco de Dados
echo ========================================
echo.

echo [1/4] Parando todos os processos Node.js...
taskkill /f /im node.exe 2>nul
echo.

echo [2/4] Iniciando PostgreSQL e Redis via Docker...
docker-compose up -d postgres-auth redis
echo.

echo [3/4] Aguardando 15 segundos para os serviços iniciarem...
timeout /t 15 /nobreak >nul
echo.

echo [4/4] Iniciando microserviços...
npm run start:dev
echo.

echo Servicos iniciados!
echo.
echo URLs:
echo - Gateway: http://localhost:3000
echo - Auth Service: http://localhost:4001
echo - Frontend: http://localhost:3001
echo - PostgreSQL: localhost:5432
echo - Redis: localhost:6379
echo.
pause

