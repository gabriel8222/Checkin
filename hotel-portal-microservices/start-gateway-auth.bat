@echo off
echo ========================================
echo   Gateway + Auth Service - Local
echo ========================================
echo.

echo [1/4] Parando containers Docker...
docker-compose down 2>nul

echo [2/4] Verificando dependencias...
echo Verificando Node.js...
node --version
echo Verificando npm...
npm --version

echo [3/4] Instalando dependencias...
echo Instalando dependencias do Gateway...
cd gateway
npm install
echo.

echo Instalando dependencias do Auth Service...
cd ../auth-service
npm install
echo.

echo Instalando dependencias do Frontend...
cd ../frontend
npm install
echo.

echo [4/4] Configurando variaveis de ambiente...
echo Criando arquivo .env para Gateway...
cd ../gateway
if not exist .env (
    echo DATABASE_URL="postgresql://postgres:password@localhost:5432/checkin_app?schema=public" > .env
    echo JWT_SECRET="your-super-secret-jwt-key-here-change-in-production" >> .env
    echo JWT_REFRESH_SECRET="your-super-secret-refresh-key-here-change-in-production" >> .env
    echo JWT_EXPIRES_IN="1h" >> .env
    echo JWT_REFRESH_EXPIRES_IN="7d" >> .env
    echo CORS_ORIGIN="http://localhost:3000,http://localhost:3001" >> .env
    echo NODE_ENV="development" >> .env
    echo PORT=3000 >> .env
    echo FRONTEND_URL="http://localhost:3001" >> .env
    echo REDIS_URL="redis://localhost:6379" >> .env
    echo KAFKA_BROKER="localhost:9092" >> .env
    echo JAEGER_ENDPOINT="http://localhost:14268/api/traces" >> .env
    echo AUTH_SERVICE_URL="http://localhost:4001" >> .env
    echo.
    echo Arquivo .env criado para Gateway
)

echo Criando arquivo .env para Auth Service...
cd ../auth-service
if not exist .env (
    echo DATABASE_URL="postgresql://auth_user:auth_password@localhost:5432/auth_db?schema=public" > .env
    echo JWT_SECRET="your-super-secret-jwt-key-here-change-in-production" >> .env
    echo JWT_EXPIRES_IN="15m" >> .env
    echo REFRESH_TOKEN_EXPIRES_IN="30d" >> .env
    echo NODE_ENV="development" >> .env
    echo PORT=4001 >> .env
    echo REDIS_URL="redis://localhost:6379" >> .env
    echo KAFKA_BROKER="localhost:9092" >> .env
    echo JAEGER_ENDPOINT="http://localhost:14268/api/traces" >> .env
    echo.
    echo Arquivo .env criado para Auth Service
)

echo Criando arquivo .env para Frontend...
cd ../frontend
if not exist .env (
    echo NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1 > .env
    echo NEXT_PUBLIC_WS_URL=ws://localhost:3000 >> .env
    echo NODE_ENV=development >> .env
    echo.
    echo Arquivo .env criado para Frontend
)

echo.
echo ========================================
echo   Servicos iniciados com sucesso!
echo ========================================
echo.
echo Gateway: http://localhost:3000
echo Auth Service: http://localhost:4001
echo Frontend: http://localhost:3001
echo.
echo Para parar os servicos, pressione Ctrl+C
echo.

echo Iniciando Gateway...
start "Gateway" cmd /k "cd gateway && npm run start:dev"

echo Aguardando 5 segundos...
timeout /t 5 /nobreak >nul

echo Iniciando Auth Service...
start "Auth Service" cmd /k "cd auth-service && npm run start:dev"

echo Aguardando 5 segundos...
timeout /t 5 /nobreak >nul

echo Iniciando Frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Todos os servicos foram iniciados!
echo Verifique as janelas do terminal que foram abertas.
echo.
echo URLs:
echo - Gateway: http://localhost:3000
echo - Auth Service: http://localhost:4001
echo - Frontend: http://localhost:3001
echo.
pause


