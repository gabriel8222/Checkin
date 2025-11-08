@echo off
echo ========================================
echo   Configurando Bancos de Dados
echo ========================================
echo.

echo [1/4] Verificando se PostgreSQL está rodando...
netstat -an | findstr :5432
if %errorlevel% neq 0 (
    echo PostgreSQL não está rodando. Iniciando...
    net start postgresql-x64-15
    timeout /t 5
)

echo [2/4] Verificando se Redis está rodando...
netstat -an | findstr :6379
if %errorlevel% neq 0 (
    echo Redis não está rodando. Iniciando...
    start "Redis" cmd /k "redis-server"
    timeout /t 5
)

echo [3/4] Criando bancos de dados...
psql -U postgres -f setup-databases.sql

echo [4/4] Verificando conexões...
echo Testando PostgreSQL...
psql -U postgres -c "SELECT version();"

echo Testando Redis...
redis-cli ping

echo.
echo ========================================
echo   Configuração Concluída!
echo ========================================
echo.
echo Bancos criados:
echo - auth_db (usuário: auth_user)
echo - booking_db (usuário: booking_user)
echo - guest_db (usuário: guest_user)
echo - payment_db (usuário: payment_user)
echo - notification_db (usuário: notification_user)
echo - hotel_management_db (usuário: hotel_management_user)
echo - communication_db (usuário: communication_user)
echo - consumption_db (usuário: consumption_user)
echo.
echo Redis: localhost:6379
echo PostgreSQL: localhost:5432
echo.
pause


