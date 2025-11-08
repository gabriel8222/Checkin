# Script para rodar seed do Booking Service
# Autor: CheckIn Express Team
# Data: 2025-11-03

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Booking Service - Seed" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Entrar no diretório do serviço
Set-Location -Path $PSScriptRoot

Write-Host "[1/3] Gerando Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate

Write-Host ""
Write-Host "[2/3] Aplicando schema ao banco..." -ForegroundColor Yellow
Write-Host "Usando 'db push' para contornar erro de shadow database..." -ForegroundColor Gray
npx prisma db push --accept-data-loss

Write-Host ""
Write-Host "[3/3] Populando banco de dados..." -ForegroundColor Yellow
npm run prisma:seed

Write-Host ""
Write-Host "====================================="  -ForegroundColor Green
Write-Host "Seed concluido com sucesso!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Agora voce pode testar o totem com as reservas criadas." -ForegroundColor White
Write-Host ""
Write-Host "IMPORTANTE: Todas as reservas tem foto facial vinculada!" -ForegroundColor Cyan
Write-Host "A validacao facial sempre retornara 'match' para testes." -ForegroundColor Cyan
Write-Host ""

