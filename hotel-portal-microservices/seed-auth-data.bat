@echo off
echo ========================================
echo   Populando Dados de Teste - Auth Service
echo ========================================
echo.

echo [1/1] Executando seed do auth-service...
cd auth-service
call npx prisma db seed
if %errorlevel% neq 0 (
    echo Erro no seed do auth-service!
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo   Dados de Teste Criados!
echo ========================================
echo.
echo Usuario de teste criado:
echo - Email: admin@hotel.com
echo - Senha: admin123
echo.
echo Agora voce pode fazer login!
echo.
pause

