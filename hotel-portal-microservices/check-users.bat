@echo off
echo ========================================
echo   Verificando Usuarios no Banco
echo ========================================
echo.

echo Conectando ao banco auth_db...
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U auth_user -d auth_db -c "SELECT email, name FROM users;"

echo.
echo Se nao houver usuarios, execute:
echo "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U auth_user -d auth_db -c "INSERT INTO users (email, name, password) VALUES ('admin@hotel.com', 'Admin', 'admin123');"
echo.
pause

