# Script PowerShell para iniciar todos os microserviços do CheckIn Express
# Autor: CheckIn Express Team

param(
    [switch]$RemoveImages,
    [switch]$SkipBuild
)

# Cores para output
$Red = "Red"
$Green = "Green"
$Yellow = "Yellow"
$Blue = "Blue"

# Função para log
function Write-Log {
    param([string]$Message)
    Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $Message" -ForegroundColor $Blue
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor $Red
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor $Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor $Yellow
}

Write-Log "🚀 Iniciando microserviços do CheckIn Express..."

# Verificar se Docker está rodando
try {
    docker info | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker não está rodando"
    }
} catch {
    Write-Error "Docker não está rodando. Por favor, inicie o Docker Desktop."
    exit 1
}

# Verificar se docker-compose está disponível
$useDockerCompose = $false
try {
    docker-compose --version | Out-Null
    if ($LASTEXITCODE -eq 0) {
        $useDockerCompose = $true
        Write-Log "Usando docker-compose (standalone)"
    } else {
        throw "docker-compose não encontrado"
    }
} catch {
    try {
        docker compose version | Out-Null
        if ($LASTEXITCODE -eq 0) {
            $useDockerCompose = $false
            Write-Log "Usando docker compose (plugin)"
        } else {
            throw "docker compose não encontrado"
        }
    } catch {
        Write-Error "Nem docker-compose nem docker compose estão disponíveis. Por favor, instale o Docker Desktop."
        exit 1
    }
}

# Função para executar comando docker-compose
function Invoke-DockerCompose {
    param([string]$Command)
    if ($useDockerCompose) {
        Invoke-Expression "docker-compose $Command"
    } else {
        Invoke-Expression "docker compose $Command"
    }
}

Write-Log "Parando containers existentes..."
Invoke-DockerCompose "down --remove-orphans"

if ($RemoveImages) {
    Write-Log "Removendo imagens antigas..."
    Invoke-DockerCompose "down --rmi all --volumes --remove-orphans"
}

if (-not $SkipBuild) {
    Write-Log "Construindo imagens dos microserviços..."
    Invoke-DockerCompose "build --parallel"
}

Write-Log "Iniciando infraestrutura (bancos de dados, Redis, Kafka)..."
Invoke-DockerCompose "up -d zookeeper kafka redis postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption"

Write-Log "Aguardando infraestrutura ficar pronta..."
Start-Sleep -Seconds 30

Write-Log "Iniciando microserviços..."
Invoke-DockerCompose "up -d auth-service booking-service guest-service payment-service notification-service hotel-management-service consumption-service communication-service"

Write-Log "Aguardando microserviços ficarem prontos..."
Start-Sleep -Seconds 20

Write-Log "Iniciando gateway..."
Invoke-DockerCompose "up -d gateway"

Write-Log "Aguardando gateway ficar pronto..."
Start-Sleep -Seconds 10

Write-Log "Iniciando observabilidade (Prometheus, Grafana, Jaeger)..."
Invoke-DockerCompose "up -d prometheus grafana jaeger"

Write-Log "Iniciando frontend..."
Invoke-DockerCompose "up -d frontend"

Write-Log "Verificando status dos serviços..."
Invoke-DockerCompose "ps"

Write-Host ""
Write-Success "🎉 Todos os microserviços foram iniciados com sucesso!"
Write-Host ""
Write-Host "📊 Serviços disponíveis:" -ForegroundColor $Green
Write-Host "  • Gateway: http://localhost:3000" -ForegroundColor $Green
Write-Host "  • Frontend: http://localhost:3001" -ForegroundColor $Green
Write-Host "  • Grafana: http://localhost:3000 (admin/admin)" -ForegroundColor $Green
Write-Host "  • Jaeger: http://localhost:16686" -ForegroundColor $Green
Write-Host "  • Prometheus: http://localhost:9090" -ForegroundColor $Green
Write-Host ""
Write-Host "🔧 Microserviços:" -ForegroundColor $Green
Write-Host "  • Auth Service: http://localhost:4001" -ForegroundColor $Green
Write-Host "  • Booking Service: http://localhost:4002" -ForegroundColor $Green
Write-Host "  • Guest Service: http://localhost:4003" -ForegroundColor $Green
Write-Host "  • Payment Service: http://localhost:4004" -ForegroundColor $Green
Write-Host "  • Notification Service: http://localhost:4005" -ForegroundColor $Green
Write-Host "  • Hotel Management Service: http://localhost:4006" -ForegroundColor $Green
Write-Host "  • Consumption Service: http://localhost:4007" -ForegroundColor $Green
Write-Host "  • Communication Service: http://localhost:4008" -ForegroundColor $Green
Write-Host ""
Write-Host "📋 Comandos úteis:" -ForegroundColor $Green
Write-Host "  • Ver logs: docker-compose logs -f [service-name]" -ForegroundColor $Green
Write-Host "  • Parar tudo: docker-compose down" -ForegroundColor $Green
Write-Host "  • Status: docker-compose ps" -ForegroundColor $Green
Write-Host "  • Rebuild: docker-compose build [service-name]" -ForegroundColor $Green
Write-Host ""
Write-Warning "⚠️  Lembre-se de configurar as variáveis de ambiente no arquivo .env"
