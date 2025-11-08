@echo off
echo ========================================
echo   Corrigindo Permissoes - Auth User
echo ========================================
echo.

echo [1/1] Conectando como postgres e dando permissoes ao auth_user...
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "ALTER USER auth_user CREATEDB;"

echo.
echo ========================================
echo   Permissoes Corrigidas!
echo ========================================
echo.
echo Agora voce pode executar o setup-auth-complete.bat
echo.
pause

