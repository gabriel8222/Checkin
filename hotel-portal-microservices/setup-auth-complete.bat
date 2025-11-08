@echo off
echo ========================================
echo   Configuracao Completa - Auth Service
echo ========================================
echo.

echo [1/3] Executando migration do auth-service...
cd auth-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do auth-service!
    pause
    exit /b 1
)
echo.

echo [2/3] Executando seed do auth-service...
call npx prisma db seed
if %errorlevel% neq 0 (
    echo Erro no seed do auth-service!
    pause
    exit /b 1
)
echo.

echo [3/3] Gerando cliente Prisma...
call npx prisma generate
if %errorlevel% neq 0 (
    echo Erro na geracao do cliente Prisma!
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo   Configuracao do Auth Service Concluida!
echo ========================================
echo.
echo Tabelas criadas no banco auth_db:
echo - users
echo - refresh_tokens
echo - sessions
echo - idempotency_keys
echo.
echo Usuarios de teste criados:
echo - Admin: admin@hotel.com / admin123
echo - Manager: manager@hotel.com / manager123
echo - User: user@hotel.com / user123
echo.
echo Agora voce pode testar o login!
echo.
pause

