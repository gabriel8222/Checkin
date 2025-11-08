# ============================================================================
# 🔬 Script PowerShell para Testes Azure Face API
# ============================================================================
# Facilita a execução dos testes de reconhecimento facial
# ============================================================================

Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║       🔬 Azure Face API - Testes de Reconhecimento           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Verificar se estamos na pasta correta
if (-not (Test-Path "test-azure-face.js")) {
    Write-Host "❌ ERRO: Execute este script da pasta facial-service!" -ForegroundColor Red
    exit 1
}

# Criar pasta test-images se não existir
if (-not (Test-Path "test-images")) {
    Write-Host "📁 Criando pasta test-images..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "test-images" | Out-Null
    Write-Host "✅ Pasta criada!" -ForegroundColor Green
    Write-Host ""
}

# Verificar se axios está instalado
if (-not (Test-Path "node_modules/axios")) {
    Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
    npm install axios
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erro ao instalar axios!" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Dependências instaladas!" -ForegroundColor Green
    Write-Host ""
}

# Menu
Write-Host "📋 Escolha um teste:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. 🔍 Detectar rosto em uma imagem" -ForegroundColor White
Write-Host "2. 🔄 Comparar dois rostos (Verify)" -ForegroundColor White
Write-Host "3. 👤 Registrar e reconhecer rosto (PersonGroup)" -ForegroundColor White
Write-Host "4. 📂 Abrir pasta de imagens" -ForegroundColor White
Write-Host "5. 📖 Ver guia completo" -ForegroundColor White
Write-Host "0. ❌ Sair" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Digite o número da opção"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🔍 Teste de Detecção de Rosto" -ForegroundColor Cyan
        Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
        Write-Host ""
        
        # Listar imagens disponíveis
        $images = Get-ChildItem -Path "test-images" -Include *.jpg,*.jpeg,*.png,*.bmp -Recurse
        
        if ($images.Count -eq 0) {
            Write-Host "⚠️  Nenhuma imagem encontrada em test-images/" -ForegroundColor Yellow
            Write-Host "   Adicione fotos na pasta test-images/ e tente novamente." -ForegroundColor Yellow
            Write-Host ""
            Write-Host "💡 Dica: Abra a pasta com 'Opção 4' e adicione suas fotos!" -ForegroundColor Cyan
            exit 0
        }
        
        Write-Host "📸 Imagens disponíveis:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $images.Count; $i++) {
            Write-Host "   $($i + 1). $($images[$i].Name)" -ForegroundColor White
        }
        Write-Host ""
        
        $imgChoice = Read-Host "Escolha uma imagem (número)"
        $imgIndex = [int]$imgChoice - 1
        
        if ($imgIndex -ge 0 -and $imgIndex -lt $images.Count) {
            $imagePath = $images[$imgIndex].FullName
            Write-Host ""
            Write-Host "🚀 Executando teste..." -ForegroundColor Cyan
            Write-Host ""
            node test-azure-face.js detect $imagePath
        } else {
            Write-Host "❌ Opção inválida!" -ForegroundColor Red
        }
    }
    
    "2" {
        Write-Host ""
        Write-Host "🔄 Teste de Comparação de Rostos" -ForegroundColor Cyan
        Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
        Write-Host ""
        
        # Listar imagens disponíveis
        $images = Get-ChildItem -Path "test-images" -Include *.jpg,*.jpeg,*.png,*.bmp -Recurse
        
        if ($images.Count -lt 2) {
            Write-Host "⚠️  Você precisa de pelo menos 2 imagens em test-images/" -ForegroundColor Yellow
            exit 0
        }
        
        Write-Host "📸 Imagens disponíveis:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $images.Count; $i++) {
            Write-Host "   $($i + 1). $($images[$i].Name)" -ForegroundColor White
        }
        Write-Host ""
        
        $img1Choice = Read-Host "Escolha a PRIMEIRA imagem (número)"
        $img1Index = [int]$img1Choice - 1
        
        $img2Choice = Read-Host "Escolha a SEGUNDA imagem (número)"
        $img2Index = [int]$img2Choice - 1
        
        if ($img1Index -ge 0 -and $img1Index -lt $images.Count -and 
            $img2Index -ge 0 -and $img2Index -lt $images.Count) {
            $imagePath1 = $images[$img1Index].FullName
            $imagePath2 = $images[$img2Index].FullName
            Write-Host ""
            Write-Host "🚀 Executando teste..." -ForegroundColor Cyan
            Write-Host ""
            node test-azure-face.js compare $imagePath1 $imagePath2
        } else {
            Write-Host "❌ Opção inválida!" -ForegroundColor Red
        }
    }
    
    "3" {
        Write-Host ""
        Write-Host "👤 Teste de Registro e Reconhecimento" -ForegroundColor Cyan
        Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
        Write-Host ""
        
        # Listar imagens disponíveis
        $images = Get-ChildItem -Path "test-images" -Include *.jpg,*.jpeg,*.png,*.bmp -Recurse
        
        if ($images.Count -lt 2) {
            Write-Host "⚠️  Você precisa de pelo menos 2 imagens em test-images/" -ForegroundColor Yellow
            exit 0
        }
        
        Write-Host "📸 Imagens disponíveis:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $images.Count; $i++) {
            Write-Host "   $($i + 1). $($images[$i].Name)" -ForegroundColor White
        }
        Write-Host ""
        
        $registerChoice = Read-Host "Escolha a imagem para REGISTRO (número)"
        $registerIndex = [int]$registerChoice - 1
        
        $identifyChoice = Read-Host "Escolha a imagem para RECONHECIMENTO (número)"
        $identifyIndex = [int]$identifyChoice - 1
        
        $personName = Read-Host "Digite o nome da pessoa"
        
        if ($registerIndex -ge 0 -and $registerIndex -lt $images.Count -and 
            $identifyIndex -ge 0 -and $identifyIndex -lt $images.Count -and
            $personName -ne "") {
            $registerPath = $images[$registerIndex].FullName
            $identifyPath = $images[$identifyIndex].FullName
            Write-Host ""
            Write-Host "🚀 Executando teste..." -ForegroundColor Cyan
            Write-Host ""
            node test-azure-face.js register $registerPath $identifyPath $personName
        } else {
            Write-Host "❌ Opção inválida!" -ForegroundColor Red
        }
    }
    
    "4" {
        Write-Host ""
        Write-Host "📂 Abrindo pasta de imagens..." -ForegroundColor Cyan
        Invoke-Item "test-images"
        Write-Host "✅ Pasta aberta!" -ForegroundColor Green
        Write-Host ""
        Write-Host "💡 Adicione suas fotos nesta pasta e execute os testes!" -ForegroundColor Yellow
    }
    
    "5" {
        Write-Host ""
        Write-Host "📖 Abrindo guia completo..." -ForegroundColor Cyan
        if (Test-Path "TESTE_AZURE_FACE.md") {
            Invoke-Item "TESTE_AZURE_FACE.md"
            Write-Host "✅ Guia aberto!" -ForegroundColor Green
        } else {
            Write-Host "❌ Arquivo TESTE_AZURE_FACE.md não encontrado!" -ForegroundColor Red
        }
    }
    
    "0" {
        Write-Host ""
        Write-Host "👋 Até logo!" -ForegroundColor Cyan
        exit 0
    }
    
    default {
        Write-Host ""
        Write-Host "❌ Opção inválida!" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "✨ Teste concluído!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Para mais informações, consulte: TESTE_AZURE_FACE.md" -ForegroundColor Cyan


