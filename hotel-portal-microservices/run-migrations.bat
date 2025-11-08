@echo off
echo ========================================
echo   Executando Migrations - CheckIn Express
echo ========================================
echo.

echo [1/8] Executando migration do auth-service...
cd auth-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do auth-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [2/8] Executando migration do booking-service...
cd booking-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do booking-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [3/8] Executando migration do guest-service...
cd guest-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do guest-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [4/8] Executando migration do payment-service...
cd payment-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do payment-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [5/8] Executando migration do notification-service...
cd notification-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do notification-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [6/8] Executando migration do hotel-management-service...
cd hotel-management-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do hotel-management-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [7/8] Executando migration do consumption-service...
cd consumption-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do consumption-service!
    pause
    exit /b 1
)
cd ..
echo.

echo [8/8] Executando migration do communication-service...
cd communication-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do communication-service!
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo   Migrations Concluidas!
echo ========================================
echo.
echo Todas as tabelas foram criadas nos bancos de dados:
echo - auth_db (auth-service)
echo - booking_db (booking-service)
echo - guest_db (guest-service)
echo - payment_db (payment-service)
echo - notification_db (notification-service)
echo - hotel_management_db (hotel-management-service)
echo - consumption_db (consumption-service)
echo - communication_db (communication-service)
echo.
echo Agora voce pode executar os servicos!
echo.
pause

