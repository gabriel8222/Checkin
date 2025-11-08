# Script para baixar imagens de teste

Write-Host "Baixando imagens de teste..." -ForegroundColor Yellow

# Criar diretório de testes
New-Item -ItemType Directory -Force -Path "test-images" | Out-Null

# URLs de imagens de teste (pessoas diferentes para testar)
$images = @{
    "person1_photo1.jpg" = "https://raw.githubusercontent.com/deepinsight/insightface/master/python-package/insightface/data/images/t1.jpg"
    "person2_photo1.jpg" = "https://raw.githubusercontent.com/deepinsight/insightface/master/python-package/insightface/data/images/Tom_Hanks_54745.png"
}

foreach ($imageName in $images.Keys) {
    $url = $images[$imageName]
    $outputPath = "test-images\$imageName"
    
    Write-Host "Baixando $imageName..." -ForegroundColor Gray
    
    try {
        Invoke-WebRequest -Uri $url -OutFile $outputPath
        Write-Host "  OK - $imageName baixado" -ForegroundColor Green
    } catch {
        Write-Host "  ERRO ao baixar $imageName" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Imagens de teste prontas em: test-images\" -ForegroundColor Green
Write-Host ""
Write-Host "Agora teste com:" -ForegroundColor Cyan
Write-Host "  - person1_photo1.jpg (mesma pessoa - deve dar match consigo mesma)" -ForegroundColor White
Write-Host "  - person2_photo1.jpg (pessoa diferente - deve dar no_match)" -ForegroundColor White
Write-Host ""
Write-Host "Acesse: http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "E teste o endpoint POST /validate_face" -ForegroundColor Yellow
Write-Host ""


