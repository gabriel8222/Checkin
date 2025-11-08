@echo off
echo ========================================
echo   Testando Redis
echo ========================================
echo.

echo Testando conexão com Redis...
cd "C:\Program Files\Redis\"
.\redis-cli.exe ping

echo.
echo Se retornou "PONG", o Redis está funcionando!
echo.
pause


