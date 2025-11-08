@echo off
echo ========================================
echo   Executando Migration - Auth Service
echo ========================================
echo.

echo [1/1] Executando migration do auth-service...
cd auth-service
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo Erro na migration do auth-service!
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo   Migration do Auth Service Concluida!
echo ========================================
echo.
echo Tabelas criadas no banco auth_db:
echo - users
echo - refresh_tokens
echo - sessions
echo - idempotency_keys
echo.
echo Agora voce pode testar o login!
echo.
pause

