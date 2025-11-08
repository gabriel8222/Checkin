# Script para iniciar todos os microservicos em um unico terminal
# Execute: .\start-all.ps1

param(
    [switch]$Build,
    [switch]$NoFrontend
)

# Variavel global para armazenar informacoes dos servicos
$script:allServices = @()
$script:allJobs = @()

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Iniciando todos os microservicos" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Todos os servicos rodarao neste mesmo terminal" -ForegroundColor Yellow
Write-Host "Pressione Ctrl+C para parar todos os servicos" -ForegroundColor Yellow
Write-Host ""

# Configuracoes dos servicos
$services = @(
    @{
        Name = "session-service"
        Path = "session-service"
        Command = "npm run start:dev"
        Port = 3001
        RequiresEnv = $true
        EnvVar = "DATABASE_URL"
        # Valor padrão (será sobrescrito por .env se existir)
        EnvValue = "postgresql://postgres:postgres123@localhost:5432/sessions_db?schema=public"
        RequiresBuild = $false
    },
    @{
        Name = "validation-service"
        Path = "validation-service"
        Command = "node main.js"
        Port = 3002
        RequiresEnv = $false
        RequiresBuild = $false
    },
    @{
        Name = "facial-service"
        Path = "facial-service"
        Command = "node main.js"
        Port = 3003
        RequiresEnv = $false
        RequiresBuild = $false
    },
    @{
        Name = "notification-service"
        Path = "notification-service"
        Command = "node main.js"
        Port = 3004
        RequiresEnv = $false
        RequiresBuild = $false
    },
    @{
        Name = "websocket-service"
        Path = "websocket-service"
        Command = "node dist/main.js"
        Port = 3005
        RequiresEnv = $false
        RequiresBuild = $true
    },
    @{
        Name = "notification-service-totem"
        Path = "notification-service-totem"
        Command = "node dist/main.js"
        Port = 3006
        RequiresEnv = $false
        RequiresBuild = $true
    }
)

$frontend = @{
    Name = "totem-frontend"
    Path = "totem-frontend"
    Command = "npx expo start --lan --clear"
    Port = 8081
}

# Funcao para construir servico se necessario
function Build-Service {
    param($service)
    
    $servicePath = Join-Path $PSScriptRoot $service.Path
    
    if ($service.RequiresBuild -and (Test-Path $servicePath)) {
        Write-Host "[BUILD] Compilando $($service.Name)..." -ForegroundColor Yellow
        Push-Location $servicePath
        
        try {
            # Verifica se e NestJS
            if (Test-Path "nest-cli.json") {
                npm run build
            } else {
                # Outros tipos de build podem ser adicionados aqui
                Write-Host "[AVISO] Tipo de build desconhecido para $($service.Name)" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "[ERRO] Falha ao compilar $($service.Name): $_" -ForegroundColor Red
        } finally {
            Pop-Location
        }
    }
}

# Build dos servicos que precisam, se solicitado
if ($Build) {
    Write-Host "Compilando servicos que requerem build..." -ForegroundColor Cyan
    foreach ($service in $services) {
        if ($service.RequiresBuild) {
            Build-Service $service
        }
    }
    Write-Host ""
}

# Verifica se as portas estao disponiveis
Write-Host "Verificando portas..." -ForegroundColor Cyan
$portasOcupadas = @()
foreach ($service in $services) {
    $portaEmUso = Get-NetTCPConnection -LocalPort $service.Port -ErrorAction SilentlyContinue
    if ($portaEmUso) {
        Write-Host "[AVISO] Porta $($service.Port) ja esta em uso para $($service.Name)" -ForegroundColor Yellow
        $portasOcupadas += $service.Name
    }
}
Write-Host ""

if ($portasOcupadas.Count -gt 0) {
    Write-Host "[AVISO] Algumas portas estao ocupadas. Alguns servicos podem nao iniciar." -ForegroundColor Yellow
    Write-Host ""
}

# Inicia os microservicos em background usando jobs
Write-Host "Iniciando microservicos em background..." -ForegroundColor Cyan
foreach ($service in $services) {
    $servicePath = Join-Path $PSScriptRoot $service.Path
    
    if (-not (Test-Path $servicePath)) {
        Write-Host "[AVISO] Diretorio nao encontrado: $($service.Path) - Pulando..." -ForegroundColor Yellow
        continue
    }
    
    # Verifica se o servico precisa de build e se o arquivo existe
    if ($service.RequiresBuild) {
        $distPath = Join-Path $servicePath "dist\main.js"
        if (-not (Test-Path $distPath)) {
            Write-Host "[AVISO] $($service.Name) precisa ser compilado primeiro. Execute 'npm run build' em $($service.Path)" -ForegroundColor Yellow
            Write-Host "[AVISO] Pulando $($service.Name)..." -ForegroundColor Yellow
            continue
        }
    }
    
    # Verifica se o arquivo principal existe
    $mainFile = if ($service.Command -like "*dist*") {
        Join-Path $servicePath "dist\main.js"
    } elseif ($service.Command -like "*main.js*") {
        Join-Path $servicePath "main.js"
    } else {
        $null
    }
    
    if ($mainFile -and -not (Test-Path $mainFile)) {
        Write-Host "[AVISO] Arquivo principal nao encontrado em $($service.Path) - Pulando..." -ForegroundColor Yellow
        continue
    }
    
    Write-Host "[$($script:allServices.Count + 1)/$($services.Count)] Iniciando $($service.Name) na porta $($service.Port)..." -ForegroundColor Yellow
    
    # Cria script block para rodar em background
    $scriptBlock = {
        param($servicePath, $command, $serviceName, $envVar, $envValue)
        
        Set-Location $servicePath
        
        # Tenta ler do arquivo .env primeiro
        $finalEnvValue = $envValue
        if ($envVar) {
            $envFile = Join-Path $servicePath ".env"
            if (Test-Path $envFile) {
                $envContent = Get-Content $envFile -Raw
                if ($envContent -match "${envVar}=(.+)") {
                    $finalEnvValue = $matches[1].Trim('"').Trim("'")
                    Write-Host "[$serviceName] Usando $envVar do arquivo .env" -ForegroundColor Cyan
                }
            }
            
            # Se não encontrou no .env e tem valor padrão, usa o padrão
            if (-not $finalEnvValue -and $envValue) {
                $finalEnvValue = $envValue
            }
            
            # Define a variável de ambiente
            if ($finalEnvValue) {
                Set-Item -Path "env:$envVar" -Value $finalEnvValue
                Write-Host "[$serviceName] $envVar configurada" -ForegroundColor Green
            } else {
                Write-Host "[$serviceName] [AVISO] $envVar não configurada! Verifique o arquivo .env" -ForegroundColor Yellow
            }
        }
        
        # Redireciona output com prefixo do servico
        & { Invoke-Expression $command } *>&1 | ForEach-Object {
            "[$serviceName] $_"
        }
    }
    
    $job = Start-Job -ScriptBlock $scriptBlock -ArgumentList $servicePath, $service.Command, $service.Name, $service.EnvVar, $service.EnvValue
    $script:allJobs += $job
    
    $script:allServices += @{
        Name = $service.Name
        Job = $job
        Port = $service.Port
        HasErrored = $false
    }
    
    Write-Host "[OK] $($service.Name) iniciado (Job ID: $($job.Id))" -ForegroundColor Green
    Start-Sleep -Milliseconds 500
}

Write-Host ""

# Pergunta se deseja iniciar o frontend
if (-not $NoFrontend) {
    $iniciarFrontend = Read-Host "Deseja iniciar o frontend (totem-frontend)? (S/N)"
    if ($iniciarFrontend -eq "S" -or $iniciarFrontend -eq "s" -or $iniciarFrontend -eq "Y" -or $iniciarFrontend -eq "y") {
        $frontendPath = Join-Path $PSScriptRoot $frontend.Path
        
        if (Test-Path $frontendPath) {
            Write-Host "Iniciando $($frontend.Name) em janela separada para exibir QR Code..." -ForegroundColor Yellow
            
            # Obtem o IP local da maquina
            try {
                $adapters = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | 
                    Where-Object { 
                        $_.IPAddress -notlike "127.*" -and 
                        $_.IPAddress -notlike "169.254.*" -and
                        $_.AddressState -eq "Preferred"
                    }
                $ipLocal = ($adapters | Select-Object -First 1).IPAddress
            } catch {
                $ipLocal = $null
            }
            
            if (-not $ipLocal) {
                $ipLocal = "localhost"
            }
            
            Write-Host "" -ForegroundColor Cyan
            Write-Host "================================================" -ForegroundColor Cyan
            Write-Host "  INFORMACOES DE CONEXAO DO TOTEM" -ForegroundColor Cyan
            Write-Host "================================================" -ForegroundColor Cyan
            Write-Host "  IP Local: $ipLocal" -ForegroundColor Yellow
            Write-Host "  URL de Conexao: exp://$ipLocal`:8081" -ForegroundColor Yellow
            Write-Host "  QR Code aparecera na janela do Expo" -ForegroundColor Yellow
            Write-Host "================================================" -ForegroundColor Cyan
            Write-Host "" -ForegroundColor Cyan
            
            # Inicia o frontend em uma janela separada para que o QR code apareca
            $frontendCommand = "cd '$frontendPath'; $($frontend.Command)"
            Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCommand -WindowStyle Normal
            
            Write-Host "[OK] $($frontend.Name) iniciado em janela separada" -ForegroundColor Green
        } else {
            Write-Host "[ERRO] Diretorio nao encontrado: $($frontend.Path)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Servicos Iniciados" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

foreach ($serviceInfo in $script:allServices) {
    Write-Host "  - $($serviceInfo.Name) (Job ID: $($serviceInfo.Job.Id), Porta: $($serviceInfo.Port))" -ForegroundColor Green
}

Write-Host ""
Write-Host "Aguardando servicos iniciarem..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "Verificando servicos..." -ForegroundColor Cyan
foreach ($serviceInfo in $script:allServices) {
    $portaEmUso = Get-NetTCPConnection -LocalPort $serviceInfo.Port -ErrorAction SilentlyContinue
    if ($portaEmUso) {
        Write-Host "[OK] $($serviceInfo.Name) esta rodando na porta $($serviceInfo.Port)" -ForegroundColor Green
    } else {
        Write-Host "[AVISO] $($serviceInfo.Name) pode nao ter iniciado ainda na porta $($serviceInfo.Port)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Logs dos Servicos" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Pressione Ctrl+C para parar todos os servicos" -ForegroundColor Yellow
Write-Host ""

# Funcao para tratar Ctrl+C
$null = Register-EngineEvent PowerShell.Exiting -Action {
    Write-Host ""
    Write-Host "Parando todos os servicos..." -ForegroundColor Yellow
    foreach ($job in $script:allJobs) {
        Stop-Job -Id $job.Id -ErrorAction SilentlyContinue
        Remove-Job -Id $job.Id -ErrorAction SilentlyContinue
    }
}

try {
    # Loop para mostrar logs de todos os servicos
    while ($true) {
        $hasOutput = $false
        
        foreach ($serviceInfo in $script:allServices) {
            $job = $serviceInfo.Job
            
            # Pula se o job ja foi marcado como com erro
            if ($serviceInfo.HasErrored) {
                continue
            }
            
            # Verifica o estado do job primeiro
            if ($job.State -eq "Failed" -or $job.State -eq "Completed") {
                if (-not $serviceInfo.HasErrored) {
                    $serviceInfo.HasErrored = $true
                    $errorOutput = Receive-Job -Job $job -ErrorAction SilentlyContinue
                    Write-Host "[ERRO] $($serviceInfo.Name) parou inesperadamente!" -ForegroundColor Red
                    if ($errorOutput) {
                        # Mostra apenas as primeiras linhas do erro para nao poluir
                        $errorLines = $errorOutput | Select-Object -First 20
                        foreach ($line in $errorLines) {
                            Write-Host $line -ForegroundColor Red
                        }
                        if (($errorOutput | Measure-Object).Count -gt 20) {
                            Write-Host "[...] Erro truncado. Verifique o job manualmente para mais detalhes." -ForegroundColor Yellow
                        }
                    }
                    Write-Host "[AVISO] $($serviceInfo.Name) nao sera mais monitorado. Use 'Get-Job -Id $($job.Id) | Receive-Job' para ver mais detalhes." -ForegroundColor Yellow
                }
                continue
            }
            
            # Recebe output apenas de jobs rodando
            if ($job.State -eq "Running") {
                $output = Receive-Job -Job $job -ErrorAction SilentlyContinue
                
                if ($output) {
                    foreach ($line in $output) {
                        Write-Host $line
                        $hasOutput = $true
                    }
                }
            }
        }
        
        if (-not $hasOutput) {
            Start-Sleep -Milliseconds 100
        }
    }
} catch {
    Write-Host ""
    Write-Host "Parando todos os servicos..." -ForegroundColor Yellow
} finally {
    foreach ($job in $script:allJobs) {
        Stop-Job -Id $job.Id -ErrorAction SilentlyContinue
        Remove-Job -Id $job.Id -ErrorAction SilentlyContinue
    }
    Write-Host "[OK] Todos os servicos foram parados" -ForegroundColor Green
}

