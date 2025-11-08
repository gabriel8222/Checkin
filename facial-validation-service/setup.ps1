# Setup script for Facial Validation Service (Windows)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Facial Validation Service - Setup" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check Python
$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCmd) {
    Write-Host "X Python not found. Please install Python 3.9+" -ForegroundColor Red
    exit 1
}

Write-Host "OK Python found" -ForegroundColor Green

# Create virtual environment
Write-Host ""
Write-Host "[1/5] Creating virtual environment..." -ForegroundColor Yellow
python -m venv venv

# Activate virtual environment
Write-Host "[2/5] Activating virtual environment..." -ForegroundColor Yellow
.\venv\Scripts\Activate.ps1

# Upgrade pip
Write-Host "[3/5] Upgrading pip..." -ForegroundColor Yellow
python -m pip install --upgrade pip

# Install dependencies
Write-Host "[4/5] Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

# Create .env from example
Write-Host "[5/5] Creating .env file..." -ForegroundColor Yellow
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "OK .env created from .env.example" -ForegroundColor Green
} else {
    Write-Host "Warning .env already exists, skipping" -ForegroundColor Yellow
}

# Create directories
New-Item -ItemType Directory -Force -Path models, temp, logs | Out-Null

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " OK Setup completed successfully!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Activate venv: .\venv\Scripts\Activate.ps1" -ForegroundColor White
Write-Host "  2. Configure .env if needed" -ForegroundColor White
Write-Host "  3. Run: python -m app.main" -ForegroundColor White
Write-Host "  4. Access: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""


