# 🔒 Script PowerShell para gerar certificados SSL/TLS para o Totem
# Para Windows PowerShell

Write-Host "🔒 Gerando certificados SSL/TLS para o Totem..." -ForegroundColor Green

# Verificar se OpenSSL está disponível
try {
    $opensslVersion = & openssl version 2>$null
    Write-Host "✅ OpenSSL encontrado: $opensslVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ OpenSSL não encontrado!" -ForegroundColor Red
    Write-Host "📝 Para instalar OpenSSL no Windows:" -ForegroundColor Yellow
    Write-Host "   1. Chocolatey: choco install openssl" -ForegroundColor Cyan
    Write-Host "   2. Ou baixe de: https://slproweb.com/products/Win32OpenSSL.html" -ForegroundColor Cyan
    Write-Host "   3. Ou use Git Bash que já inclui OpenSSL" -ForegroundColor Cyan
    exit 1
}

# Criar diretórios se não existirem
if (!(Test-Path "ssl\certs")) { New-Item -ItemType Directory -Path "ssl\certs" -Force }
if (!(Test-Path "ssl\private")) { New-Item -ItemType Directory -Path "ssl\private" -Force }
if (!(Test-Path "ssl\conf")) { New-Item -ItemType Directory -Path "ssl\conf" -Force }

# Gerar chave privada
Write-Host "🔑 Gerando chave privada..." -ForegroundColor Yellow
& openssl genrsa -out "ssl\private\totem.key" 2048

# Gerar certificado auto-assinado
Write-Host "📜 Gerando certificado auto-assinado..." -ForegroundColor Yellow
& openssl req -new -x509 -key "ssl\private\totem.key" -out "ssl\certs\totem.crt" -days 365 -config "ssl\conf\totem.conf" -extensions v3_req

# Gerar certificado para desenvolvimento
Write-Host "🛠️ Gerando certificado para desenvolvimento..." -ForegroundColor Yellow
& openssl req -new -x509 -key "ssl\private\totem.key" -out "ssl\certs\totem-dev.crt" -days 365 -config "ssl\conf\totem.conf" -extensions v3_req

# Gerar certificado para produção
Write-Host "🚀 Gerando certificado para produção..." -ForegroundColor Yellow
& openssl req -new -x509 -key "ssl\private\totem.key" -out "ssl\certs\totem-prod.crt" -days 365 -config "ssl\conf\totem.conf" -extensions v3_req

# Verificar certificados
Write-Host "✅ Verificando certificados gerados..." -ForegroundColor Green
& openssl x509 -in "ssl\certs\totem.crt" -text -noout | Select-String -Pattern "(Subject:|DNS:|IP Address:)"

Write-Host ""
Write-Host "🎉 Certificados SSL gerados com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "📁 Arquivos criados:" -ForegroundColor Cyan
Write-Host "   🔑 Chave privada: ssl\private\totem.key" -ForegroundColor White
Write-Host "   📜 Certificado: ssl\certs\totem.crt" -ForegroundColor White
Write-Host "   🛠️  Dev cert: ssl\certs\totem-dev.crt" -ForegroundColor White
Write-Host "   🚀 Prod cert: ssl\certs\totem-prod.crt" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Yellow
Write-Host "   - Para desenvolvimento: use os certificados gerados" -ForegroundColor White
Write-Host "   - Para produção: substitua por certificados válidos" -ForegroundColor White
Write-Host "   - Configure DNS para apontar para seu servidor" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Para usar com Let's Encrypt em produção:" -ForegroundColor Cyan
Write-Host "   sudo certbot certonly --standalone -d totem.hotel.com" -ForegroundColor White
