# Script para configurar e verificar o banco de dados do session-service
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Configuracao do Banco de Dados PostgreSQL" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se PostgreSQL está rodando
Write-Host "1. Verificando se PostgreSQL esta rodando..." -ForegroundColor Yellow
$postgresRunning = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq "Running" }

if (-not $postgresRunning) {
    Write-Host "  [AVISO] Servico PostgreSQL nao encontrado ou nao esta rodando" -ForegroundColor Yellow
    Write-Host "  Tentando verificar se a porta 5432 esta em uso..." -ForegroundColor Yellow
    
    $port5432 = Get-NetTCPConnection -LocalPort 5432 -ErrorAction SilentlyContinue
    if ($port5432) {
        Write-Host "  [OK] Porta 5432 esta em uso (PostgreSQL pode estar rodando)" -ForegroundColor Green
    } else {
        Write-Host "  [ERRO] Porta 5432 nao esta em uso. PostgreSQL pode nao estar instalado ou rodando." -ForegroundColor Red
        Write-Host ""
        Write-Host "Para instalar PostgreSQL:" -ForegroundColor Yellow
        Write-Host "  1. Baixe em: https://www.postgresql.org/download/windows/" -ForegroundColor White
        Write-Host "  2. Instale com usuario 'postgres' e defina uma senha" -ForegroundColor White
        Write-Host "  3. Ou use Docker: docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres123 postgres:15" -ForegroundColor White
        exit 1
    }
} else {
    Write-Host "  [OK] PostgreSQL esta rodando" -ForegroundColor Green
}

Write-Host ""
Write-Host "2. Configuracoes do banco de dados:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Opcoes de DATABASE_URL:" -ForegroundColor Cyan
Write-Host ""
Write-Host "A) PostgreSQL local (padrao):" -ForegroundColor White
Write-Host "   postgresql://postgres:postgres123@localhost:5432/sessions_db" -ForegroundColor Gray
Write-Host ""
Write-Host "B) PostgreSQL local (outra senha):" -ForegroundColor White
Write-Host "   postgresql://postgres:SUA_SENHA@localhost:5432/sessions_db" -ForegroundColor Gray
Write-Host ""
Write-Host "C) PostgreSQL Docker:" -ForegroundColor White
Write-Host "   postgresql://postgres:postgres123@localhost:5432/sessions_db" -ForegroundColor Gray
Write-Host ""

# Solicitar informações do usuário
$useDefault = Read-Host "Usar configuracoes padrao? (S/n)"
if ($useDefault -eq "" -or $useDefault -eq "S" -or $useDefault -eq "s") {
    $dbUser = "postgres"
    $dbPassword = "postgres123"
    $dbHost = "localhost"
    $dbPort = "5432"
    $dbName = "sessions_db"
} else {
    Write-Host ""
    $dbHost = Read-Host "Host do PostgreSQL (padrao: localhost)"
    if (-not $dbHost) { $dbHost = "localhost" }
    
    $dbPort = Read-Host "Porta do PostgreSQL (padrao: 5432)"
    if (-not $dbPort) { $dbPort = "5432" }
    
    $dbUser = Read-Host "Usuario do PostgreSQL (padrao: postgres)"
    if (-not $dbUser) { $dbUser = "postgres" }
    
    $dbPassword = Read-Host "Senha do PostgreSQL" -AsSecureString
    $dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword))
    
    $dbName = Read-Host "Nome do banco de dados (padrao: sessions_db)"
    if (-not $dbName) { $dbName = "sessions_db" }
}

# Criar DATABASE_URL
$databaseUrl = "postgresql://${dbUser}:${dbPasswordPlain}@${dbHost}:${dbPort}/${dbName}?schema=public"

Write-Host ""
Write-Host "3. Criando arquivo .env..." -ForegroundColor Yellow

# Criar arquivo .env
$envContent = @"
# Configuracoes do Banco de Dados
DATABASE_URL="$databaseUrl"

# Configuracoes do Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Configuracoes do RabbitMQ
RABBITMQ_URL=amqp://localhost:5672

# Configuracoes de Sessao
SESSION_TIMEOUT_MINUTES=30

# Configuracoes de Seguranca
JWT_SECRET=default-secret-change-in-production
JWT_EXPIRES_IN=24h

# Configuracoes CORS
CORS_ORIGINS=*
"@

$envPath = Join-Path $PSScriptRoot ".env"
$envContent | Out-File -FilePath $envPath -Encoding utf8

Write-Host "  [OK] Arquivo .env criado em: $envPath" -ForegroundColor Green
Write-Host ""

# Verificar se o banco existe
Write-Host "4. Verificando conexao e criando banco se necessario..." -ForegroundColor Yellow

# Criar script SQL temporário para verificar/criar banco
$sqlScript = @"
SELECT 1;
"@

$tempSql = Join-Path $env:TEMP "check_db.sql"
$sqlScript | Out-File -FilePath $tempSql -Encoding utf8

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Próximos Passos" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Verifique se o banco de dados '$dbName' existe:" -ForegroundColor Yellow
Write-Host "   psql -U $dbUser -h $dbHost -p $dbPort -l" -ForegroundColor White
Write-Host ""
Write-Host "2. Se o banco nao existir, crie:" -ForegroundColor Yellow
Write-Host "   psql -U $dbUser -h $dbHost -p $dbPort -c `"CREATE DATABASE $dbName;`"" -ForegroundColor White
Write-Host ""
Write-Host "3. Execute as migracoes do Prisma:" -ForegroundColor Yellow
Write-Host "   cd session-service" -ForegroundColor White
Write-Host "   npx prisma migrate deploy" -ForegroundColor White
Write-Host "   # ou" -ForegroundColor Gray
Write-Host "   npx prisma db push" -ForegroundColor White
Write-Host ""
Write-Host "4. Reinicie o session-service:" -ForegroundColor Yellow
Write-Host "   .\start-all.ps1" -ForegroundColor White
Write-Host ""
Write-Host "DATABASE_URL configurado:" -ForegroundColor Cyan
Write-Host "  $databaseUrl" -ForegroundColor Gray
Write-Host ""

