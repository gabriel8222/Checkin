Write-Host "Criando arquivos .env para cada microservico..." -ForegroundColor Green

# Configurações de banco de dados para cada serviço
$envConfigs = @{
    "auth-service" = @{
        "DATABASE_URL" = "postgresql://auth_user:auth_password@localhost:5432/auth_db?schema=public"
    }
    "booking-service" = @{
        "DATABASE_URL" = "postgresql://booking_user:booking_password@localhost:5433/booking_db?schema=public"
    }
    "guest-service" = @{
        "DATABASE_URL" = "postgresql://guest_user:guest_password@localhost:5434/guest_db?schema=public"
    }
    "payment-service" = @{
        "DATABASE_URL" = "postgresql://payment_user:payment_password@localhost:5435/payment_db?schema=public"
    }
    "notification-service" = @{
        "DATABASE_URL" = "postgresql://notification_user:notification_password@localhost:5436/notification_db?schema=public"
    }
    "hotel-management-service" = @{
        "DATABASE_URL" = "postgresql://hotel_management_user:hotel_management_password@localhost:5437/hotel_management_db?schema=public"
    }
    "consumption-service" = @{
        "DATABASE_URL" = "postgresql://consumption_user:consumption_password@localhost:5439/consumption_db?schema=public"
    }
    "communication-service" = @{
        "DATABASE_URL" = "postgresql://communication_user:communication_password@localhost:5438/communication_db?schema=public"
    }
}

# Variáveis comuns para todos os serviços
$commonEnv = @{
    "NODE_ENV" = "development"
    "JWT_SECRET" = "your-super-secret-jwt-key-change-in-production"
    "JWT_EXPIRES_IN" = "15m"
    "REFRESH_TOKEN_EXPIRES_IN" = "30d"
    "REDIS_URL" = "redis://localhost:6379"
    "KAFKA_BROKER" = "localhost:9092"
}

foreach ($service in $envConfigs.Keys) {
    if (Test-Path $service) {
        Write-Host "Criando .env para $service..." -ForegroundColor Yellow
        
        $envContent = @()
        
        # Adicionar variáveis comuns
        foreach ($key in $commonEnv.Keys) {
            $envContent += "$key=$($commonEnv[$key])"
        }
        
        # Adicionar variáveis específicas do serviço
        foreach ($key in $envConfigs[$service].Keys) {
            $envContent += "$key=$($envConfigs[$service][$key])"
        }
        
        # Escrever arquivo .env
        $envContent | Out-File -FilePath "$service/.env" -Encoding UTF8
        
        Write-Host "✅ .env criado para $service" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Servico $service nao encontrado" -ForegroundColor Yellow
    }
}

Write-Host "Arquivos .env criados com sucesso!" -ForegroundColor Green



