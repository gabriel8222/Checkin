# -----------------------------------------------------------------------------
# CheckIn Express - Totem React Native launcher (Metro + run-android)
# -----------------------------------------------------------------------------
# Este script abre dois terminais automaticamente:
#   1) Metro bundler em 8081
#   2) Instala/roda o app no dispositivo Android via `react-native run-android`
#
# Pré-requisitos: Android SDK instalado, dispositivo USB em modo desenvolvedor,
# dependências do projeto instaladas (`npm install`).
# -----------------------------------------------------------------------------

Write-Host "`n=== CheckIn Express - Totem React Native ===" -ForegroundColor Cyan

$baseDir     = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectPath = Join-Path $baseDir "CheckInExpress\totem-microservices\totem-frontend"

if (-not (Test-Path $projectPath)) {
    Write-Host "ERRO: Pasta do totem não encontrada em $projectPath" -ForegroundColor Red
    exit 1
}

# -------------------------------------------------------------------------
# Garantir ANDROID_HOME / local.properties
# -------------------------------------------------------------------------
$sdkPath = $env:ANDROID_HOME
if (-not $sdkPath) {
    $defaultSdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
    if (Test-Path $defaultSdk) {
        $sdkPath = $defaultSdk
    }
}

if (-not $sdkPath -or -not (Test-Path $sdkPath)) {
    Write-Host "ERRO: Android SDK não encontrado. Configure ANDROID_HOME ou edite o script." -ForegroundColor Red
    exit 1
}

$localPropertiesPath = Join-Path $projectPath "android\local.properties"
$escapedSdk = $sdkPath -replace "\\", "\\\\"
$ndkVersion = "27.1.12297006"
$preferredNdk = Join-Path $sdkPath "ndk\$ndkVersion"
if (-not (Test-Path $preferredNdk)) {
    Write-Host "ERRO: NDK 27.0.12077973 não encontrada em $preferredNdk. Instale-a com o sdkmanager." -ForegroundColor Red
    exit 1
}
$env:ANDROID_NDK_HOME = $preferredNdk
$env:NDK_HOME = $preferredNdk
$env:NDK_ROOT = $preferredNdk
$env:NDK_PATH = $preferredNdk
$escapedNdk = $preferredNdk -replace "\\", "\\\\"
"sdk.dir=$escapedSdk`r`nndk.dir=$escapedNdk" | Out-File $localPropertiesPath -Encoding ASCII

# Garantir ndkVersion no gradle.properties
$gradlePropertiesPath = Join-Path $projectPath "android\gradle.properties"
if (Test-Path $gradlePropertiesPath) {
    $gradleProps = Get-Content $gradlePropertiesPath
    $hasLine = $false
    for ($i = 0; $i -lt $gradleProps.Length; $i++) {
        if ($gradleProps[$i] -match '^android\.ndkVersion') {
            $gradleProps[$i] = "android.ndkVersion=$ndkVersion"
            $hasLine = $true
            break
        }
    }
    if (-not $hasLine) {
        $gradleProps += "android.ndkVersion=$ndkVersion"
    }
    $gradleProps | Out-File $gradlePropertiesPath -Encoding ASCII
}

# Garantir bloco ext em android/build.gradle
$buildGradlePath = Join-Path $projectPath "android\build.gradle"
if (Test-Path $buildGradlePath) {
    $buildGradle = Get-Content $buildGradlePath
    $ndkPattern = "ndkVersion\s*=\s*""{0}""" -f [regex]::Escape($ndkVersion)
    if (-not ($buildGradle -match $ndkPattern)) {
        $insertIndex = ($buildGradle | Select-String 'apply plugin: "com.facebook.react.rootproject"').LineNumber
        if ($insertIndex) {
            $extBlock = @(
                'ext {',
                ("  ndkVersion = ""{0}""" -f $ndkVersion),
                '  buildToolsVersion = "35.0.0"',
                '  compileSdkVersion = 35',
                '  targetSdkVersion = 35',
                '  minSdkVersion = 25',
                '}'
            )
            $before = $buildGradle[0..($insertIndex - 1)]
            $after = $buildGradle[$insertIndex..($buildGradle.Length - 1)]
            $newContent = $before + $extBlock + $after
            $newContent | Out-File $buildGradlePath -Encoding ASCII
        }
    }
}

# Limpar caches antigos para evitar uso da NDK errada
$androidGradleCache = Join-Path $projectPath "android\.gradle"
$androidBuildCache = Join-Path $projectPath "android\app\build"
Remove-Item $androidGradleCache -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $androidBuildCache -Recurse -Force -ErrorAction SilentlyContinue

Push-Location (Join-Path $projectPath "android")
try {
    if (-not (Test-Path (Join-Path (Get-Location) "gradlew.bat"))) {
        if (Test-Path (Join-Path (Get-Location) "gradlew")) {
            ./gradlew clean | Out-Null
        }
    } else {
        .\gradlew.bat clean | Out-Null
    }
} catch {}
finally {
    Pop-Location
}

# -------------------------------------------------------------------------
# Garantir devDependencies necessárias para o CLI standalone
# -------------------------------------------------------------------------
function Ensure-DevDependency {
    param(
        [string]$Package
    )

    Push-Location $projectPath
    try {
        $result = npm list --depth 0 $Package 2>$null
        if (-not $result -or $result -match "empty" -or $LASTEXITCODE -ne 0) {
            Write-Host "Instalando $Package..." -ForegroundColor Yellow
            npm install --save-dev $Package | Out-Null
        }
    }
    finally {
        Pop-Location
    }
}

Ensure-DevDependency "@react-native-community/cli"
Ensure-DevDependency "@react-native/metro-config"

# -------------------------------------------------------------------------
# Garantir que a porta 8081 esteja livre (se houver Metro antigo, encerra)
# -------------------------------------------------------------------------
try {
    $existing = Get-NetTCPConnection -LocalPort 8081 -ErrorAction Stop
    foreach ($conn in $existing) {
        try {
            Stop-Process -Id $conn.OwningProcess -Force -ErrorAction Stop
        } catch {}
    }
} catch {}

# -------------------------------------------------------------------------
# Abrir Metro bundler em novo terminal
# -------------------------------------------------------------------------
$metroCommand = "cd `"$projectPath`"; npx react-native start --port 8081"

Write-Host "Abrindo Metro bundler (porta 8081)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList '-NoExit','-Command', $metroCommand | Out-Null

# Dar um tempo para o Metro inicializar antes do build
Start-Sleep -Seconds 5

# -------------------------------------------------------------------------
# Abrir segundo terminal com fluxo completo (adb + run-android)
# -------------------------------------------------------------------------
$androidCommands = @(
    "cd `"$projectPath`"",
    "adb kill-server",
    "adb start-server",
    "adb wait-for-device",
    "adb devices",
    "adb reverse tcp:8081 tcp:8081",
    "npx react-native run-android --mode debug --active-arch-only --no-packager"
) -join '; '

Write-Host "Abrindo instalação do app no dispositivo..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList '-NoExit','-Command', $androidCommands | Out-Null

Write-Host "`nTudo pronto! Terminais abertos. Pressione Ctrl+C neles para encerrar." -ForegroundColor Green


