@echo off
echo ========================================
echo   Configurando Bancos de Dados
echo ========================================
echo.

echo [1/3] Verificando PostgreSQL...
psql --version
if %errorlevel% neq 0 (
    echo PostgreSQL não encontrado. Instale primeiro!
    pause
    exit
)

echo [2/3] Verificando Redis...
redis-cli --version
if %errorlevel% neq 0 (
    echo Redis não encontrado. Instale primeiro!
    pause
    exit
)

echo [3/3] Criando bancos de dados...
echo.
echo Digite a senha do usuário postgres quando solicitado:
echo.

psql -U postgres -c "CREATE USER auth_user WITH PASSWORD 'auth_password';"
psql -U postgres -c "CREATE DATABASE auth_db OWNER auth_user;"

psql -U postgres -c "CREATE USER booking_user WITH PASSWORD 'booking_password';"
psql -U postgres -c "CREATE DATABASE booking_db OWNER booking_user;"

psql -U postgres -c "CREATE USER guest_user WITH PASSWORD 'guest_password';"
psql -U postgres -c "CREATE DATABASE guest_db OWNER guest_user;"

psql -U postgres -c "CREATE USER payment_user WITH PASSWORD 'payment_password';"
psql -U postgres -c "CREATE DATABASE payment_db OWNER payment_user;"

psql -U postgres -c "CREATE USER notification_user WITH PASSWORD 'notification_password';"
psql -U postgres -c "CREATE DATABASE notification_db OWNER notification_user;"

psql -U postgres -c "CREATE USER hotel_management_user WITH PASSWORD 'hotel_management_password';"
psql -U postgres -c "CREATE DATABASE hotel_management_db OWNER hotel_management_user;"

psql -U postgres -c "CREATE USER communication_user WITH PASSWORD 'communication_password';"
psql -U postgres -c "CREATE DATABASE communication_db OWNER communication_user;"

psql -U postgres -c "CREATE USER consumption_user WITH PASSWORD 'consumption_password';"
psql -U postgres -c "CREATE DATABASE consumption_db OWNER consumption_user;"

echo.
echo ========================================
echo   Configuração Concluída!
echo ========================================
echo.
echo Bancos criados:
echo - auth_db (usuário: auth_user, senha: auth_password)
echo - booking_db (usuário: booking_user, senha: booking_password)
echo - guest_db (usuário: guest_user, senha: guest_password)
echo - payment_db (usuário: payment_user, senha: payment_password)
echo - notification_db (usuário: notification_user, senha: notification_password)
echo - hotel_management_db (usuário: hotel_management_user, senha: hotel_management_password)
echo - communication_db (usuário: communication_user, senha: communication_password)
echo - consumption_db (usuário: consumption_user, senha: consumption_password)
echo.
echo Redis: localhost:6379
echo PostgreSQL: localhost:5432
echo.
pause


