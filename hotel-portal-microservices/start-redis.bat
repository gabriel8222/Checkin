@echo off
echo ========================================
echo   Iniciando Redis
echo ========================================
echo.

echo Iniciando Redis Server...
cd "C:\Program Files\Redis\"
.\redis-server.exe

echo.
echo Redis iniciado!
echo Para testar, abra outro terminal e execute:
echo redis-cli ping
echo.
pause


