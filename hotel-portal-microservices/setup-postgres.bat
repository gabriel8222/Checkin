@echo off
echo ========================================
echo   Configurando PostgreSQL
echo ========================================
echo.

echo [1/3] Procurando PostgreSQL...
if exist "C:\Program Files\PostgreSQL\17\bin\psql.exe" (
    set PG_PATH=C:\Program Files\PostgreSQL\17\bin
    echo PostgreSQL 17 encontrado!
) else if exist "C:\Program Files\PostgreSQL\16\bin\psql.exe" (
    set PG_PATH=C:\Program Files\PostgreSQL\16\bin
    echo PostgreSQL 16 encontrado!
) else if exist "C:\Program Files\PostgreSQL\15\bin\psql.exe" (
    set PG_PATH=C:\Program Files\PostgreSQL\15\bin
    echo PostgreSQL 15 encontrado!
) else if exist "C:\Program Files\PostgreSQL\14\bin\psql.exe" (
    set PG_PATH=C:\Program Files\PostgreSQL\14\bin
    echo PostgreSQL 14 encontrado!
) else if exist "C:\Program Files\PostgreSQL\13\bin\psql.exe" (
    set PG_PATH=C:\Program Files\PostgreSQL\13\bin
    echo PostgreSQL 13 encontrado!
) else (
    echo PostgreSQL não encontrado!
    echo Instale o PostgreSQL primeiro.
    pause
    exit
)

echo [2/3] Testando conexão...
"%PG_PATH%\psql.exe" --version
if %errorlevel% neq 0 (
    echo Erro ao conectar com PostgreSQL!
    pause
    exit
)

echo [3/3] Configurando bancos de dados...
echo.
echo Digite a senha do usuário postgres quando solicitado:
echo.

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER auth_user WITH PASSWORD 'auth_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE auth_db OWNER auth_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER booking_user WITH PASSWORD 'booking_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE booking_db OWNER booking_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER guest_user WITH PASSWORD 'guest_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE guest_db OWNER guest_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER payment_user WITH PASSWORD 'payment_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE payment_db OWNER payment_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER notification_user WITH PASSWORD 'notification_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE notification_db OWNER notification_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER hotel_management_user WITH PASSWORD 'hotel_management_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE hotel_management_db OWNER hotel_management_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER communication_user WITH PASSWORD 'communication_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE communication_db OWNER communication_user;"

"%PG_PATH%\psql.exe" -U postgres -c "CREATE USER consumption_user WITH PASSWORD 'consumption_password';"
"%PG_PATH%\psql.exe" -U postgres -c "CREATE DATABASE consumption_db OWNER consumption_user;"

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
echo PostgreSQL: localhost:5432
echo Redis: localhost:6379
echo.
pause
