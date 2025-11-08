#!/bin/bash
# Setup script for Facial Validation Service (Linux/Mac)

echo "=========================================="
echo " Facial Validation Service - Setup"
echo "=========================================="
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.9+"
    exit 1
fi

echo "✅ Python 3 found"

# Create virtual environment
echo ""
echo "[1/5] Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "[2/5] Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo "[3/5] Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "[4/5] Installing dependencies..."
pip install -r requirements.txt

# Create .env from example
echo "[5/5] Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ .env created from .env.example"
else
    echo "⚠️  .env already exists, skipping"
fi

# Create directories
mkdir -p models temp logs

echo ""
echo "=========================================="
echo " ✅ Setup completed successfully!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "  1. Activate venv: source venv/bin/activate"
echo "  2. Configure .env if needed"
echo "  3. Run: python -m app.main"
echo "  4. Access: http://localhost:8000/docs"
echo ""


