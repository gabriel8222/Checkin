#
# CheckIn Express - Starter unificado sem Docker
# ------------------------------------------------
# Sobe todos os microserviços (portal + totem + facial em Python)
# no mesmo terminal, usando apenas os runtimes locais de Node e Python.
#
# Como executar:
#   powershell -ExecutionPolicy Bypass -File .\start-all-local-services.ps1
#

Write-Host "`n=== CheckIn Express - Start Local (sem Docker) ===" -ForegroundColor Cyan

$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $baseDir

# ---------------------------------------------------------------------------
# Pré-checagens básicas
# ---------------------------------------------------------------------------

function Assert-Command {
    param(
        [Parameter(Mandatory = $true)][string] $Command,
        [Parameter(Mandatory = $true)][string] $FriendlyName
    )

    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
        Write-Host "ERRO: $FriendlyName não encontrado. Adicione ao PATH e tente novamente." -ForegroundColor Red
        exit 1
    }
}

Assert-Command -Command "node" -FriendlyName "Node.js"
Assert-Command -Command "npm"  -FriendlyName "npm"

$pythonAvailable = $true
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "AVISO: Python não encontrado. O serviço 'facial-validation-service' não será iniciado." -ForegroundColor Yellow
    $pythonAvailable = $false
}

Write-Host "Configurando npm (retries e timeouts)..." -ForegroundColor Yellow
npm config set fetch-retries 5           | Out-Null
npm config set fetch-retry-factor 2      | Out-Null
npm config set fetch-retry-mintimeout 20000 | Out-Null
npm config set fetch-retry-maxtimeout 120000 | Out-Null

Write-Host "Verificando concurrently..." -ForegroundColor Yellow
$hasConcurrently = npm list -g concurrently 2>&1 | Select-String "concurrently@"
if (-not $hasConcurrently) {
    Write-Host "   Instalando concurrently globalmente..." -ForegroundColor Cyan
    npm install -g concurrently | Out-Null
}

$frontendEnvPath = Join-Path $baseDir "hotel-portal-microservices\frontend\.env.local"
if (-not (Test-Path $frontendEnvPath)) {
    Write-Host "Gerando .env.local padrão para o frontend do portal..." -ForegroundColor Yellow
    "NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1" | Out-File $frontendEnvPath -Encoding ASCII
}

# ---------------------------------------------------------------------------
# Funções auxiliares
# ---------------------------------------------------------------------------

function Ensure-NodeDependencies {
    param(
        [Parameter(Mandatory = $true)][string] $ServicePath,
        [switch] $UseLegacyPeerDeps,
        [switch] $UseCi
    )

    $nodeModulesPath = Join-Path $ServicePath "node_modules"
    if (Test-Path $nodeModulesPath) {
        return
    }

    $serviceName = Split-Path $ServicePath -Leaf
    Write-Host "   Instalando dependências de $serviceName..." -ForegroundColor DarkGray

    Push-Location $ServicePath
    try {
        if (Test-Path "package-lock.json") {
            if ($UseCi) {
                if ($UseLegacyPeerDeps) {
                    npm ci --legacy-peer-deps | Out-Null
                }
                else {
                    npm ci | Out-Null
                }
            }
            else {
                if ($UseLegacyPeerDeps) {
                    npm install --legacy-peer-deps | Out-Null
                }
                else {
                    npm install | Out-Null
                }
            }
        }
        elseif (Test-Path "pnpm-lock.yaml") {
            if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
                Write-Host "pnpm não encontrado para $serviceName. Instale pnpm ou gere package-lock.json." -ForegroundColor Red
                throw "pnpm ausente"
            }
            pnpm install | Out-Null
        }
        else {
            npm install | Out-Null
        }
    }
    finally {
        Pop-Location
    }
}

function Ensure-BuildArtifacts {
    param(
        [Parameter(Mandatory = $true)][string] $ServicePath
    )

    $distMain = Join-Path $ServicePath "dist\main.js"
    if (Test-Path $distMain) {
        return
    }

    $packageJsonPath = Join-Path $ServicePath "package.json"
    if (-not (Test-Path $packageJsonPath)) {
        return
    }

    try {
        $pkg = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
    } catch {
        return
    }

    if ($pkg.scripts -and $pkg.scripts.build) {
        $serviceName = Split-Path $ServicePath -Leaf
        Write-Host "   Gerando build de $serviceName (npm run build)..." -ForegroundColor DarkGray
        Push-Location $ServicePath
        try {
            npm run build | Out-Null
        } finally {
            Pop-Location
        }
    }
}

# ---------------------------------------------------------------------------
# Catálogo de serviços para subir
# ---------------------------------------------------------------------------

$services = @(
    # Hotel portal (Nest + Next)
    @{ Name = "GATEWAY";       Path = "hotel-portal-microservices\gateway";               Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "blue" },
    @{ Name = "AUTH";          Path = "hotel-portal-microservices\auth-service";         Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "green" },
    @{ Name = "BOOKING";       Path = "hotel-portal-microservices\booking-service";      Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "magenta" },
    @{ Name = "GUEST";         Path = "hotel-portal-microservices\guest-service";        Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "cyan" },
    @{ Name = "FINANCIAL";     Path = "hotel-portal-microservices\financial-service";    Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "yellow" },
    @{ Name = "HOTEL-MGT";     Path = "hotel-portal-microservices\hotel-management-service"; Command = "npm run start:dev"; Legacy = $true;  Ci = $true;  Color = "red" },
    @{ Name = "COMMUNICATION"; Path = "hotel-portal-microservices\communication-service"; Command = "npm run start:dev";     Legacy = $true;  Ci = $true;  Color = "white" },
    @{ Name = "CONSUMPTION";   Path = "hotel-portal-microservices\consumption-service";  Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "blueBright" },
    @{ Name = "NOTIFICATION";  Path = "hotel-portal-microservices\notification-service"; Command = "npm run start:dev";      Legacy = $true;  Ci = $true;  Color = "greenBright" },
    @{ Name = "PORTAL-FRONT";  Path = "hotel-portal-microservices\frontend";             Command = "npm run dev";            Legacy = $true;  Ci = $false; Color = "magentaBright" },

    # Totem
    @{ Name = "TOTEM-SESSION";    Path = "CheckInExpress\totem-microservices\session-service";    Command = "npm run start:dev"; Legacy = $true;  Ci = $true;  Color = "cyanBright" },
    @{ Name = "TOTEM-VALIDATION"; Path = "CheckInExpress\totem-microservices\validation-service"; Command = "node main.js";     Legacy = $false; Ci = $false; Color = "yellowBright" },
    @{ Name = "TOTEM-FACIAL";     Path = "CheckInExpress\totem-microservices\facial-service";     Command = "node main.js";     Legacy = $false; Ci = $false; Color = "redBright" },
    @{ Name = "TOTEM-NOTIF";      Path = "CheckInExpress\totem-microservices\notification-service"; Command = "node main.js";  Legacy = $false; Ci = $false; Color = "whiteBright" },
    @{ Name = "TOTEM-WS";         Path = "CheckInExpress\totem-microservices\websocket-service";  Command = "node dist/main.js"; Legacy = $false; Ci = $false; Color = "blue" }
)

if ($pythonAvailable) {
    $services += @{ Name = "FACIAL-PY"; Path = "facial-validation-service"; Command = "python -m app.main"; Legacy = $false; Ci = $false; Color = "green"; Python = $true }
}

# ---------------------------------------------------------------------------
# Instalação de dependências onde faltar
# ---------------------------------------------------------------------------

Write-Host "`nChecando dependências (node_modules)..." -ForegroundColor Yellow

foreach ($svc in $services) {
    if ($svc.ContainsKey("Python")) {
        continue
    }

    $servicePath = Join-Path $baseDir $svc.Path
    if (-not (Test-Path $servicePath)) {
        Write-Host "   [IGNORADO] Pasta não encontrada: $($svc.Path)" -ForegroundColor DarkYellow
        continue
    }

    Ensure-NodeDependencies -ServicePath $servicePath -UseLegacyPeerDeps:$($svc.Legacy) -UseCi:$($svc.Ci)
    Ensure-BuildArtifacts -ServicePath $servicePath
}

# ---------------------------------------------------------------------------
# Preparar argumentos para o concurrently
# ---------------------------------------------------------------------------

$names  = @()
$colors = @()
$cmds   = @()

foreach ($svc in $services) {
    $servicePath = Join-Path $baseDir $svc.Path
    if (-not (Test-Path $servicePath)) {
        Write-Host "   [AVISO] Serviço '$($svc.Name)' pulado (pasta não encontrada)." -ForegroundColor Yellow
        continue
    }

    $names  += $svc.Name
    $colors += $svc.Color
    $cmds   += "cd `"$servicePath`" && $($svc.Command)"
}

if ($cmds.Count -eq 0) {
    Write-Host "Nenhum serviço válido encontrado. Nada a iniciar." -ForegroundColor Red
    exit 1
}

$namesArg  = $names -join ","
$colorsArg = $colors -join ","

Write-Host "`nIniciando serviços (Ctrl+C encerra todos)..." -ForegroundColor Cyan
Write-Host "Serviços: $namesArg" -ForegroundColor Gray

npx concurrently --kill-others --restart-tries 0 --restart-after 5000 `
    --names $namesArg `
    -c $colorsArg `
    $cmds


