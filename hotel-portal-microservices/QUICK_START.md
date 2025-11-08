# 🚀 Início Rápido - Microserviços CheckIn Express

## ⚡ Passos para Executar

### 1. Verificar Docker

```powershell
# Execute este script para verificar se Docker está instalado
.\check-docker.ps1
```

### 2. Configurar Variáveis de Ambiente

```powershell
# Copiar arquivo de exemplo
copy env.example .env

# Editar o arquivo .env com suas configurações
# Especialmente importante:
# - JWT_SECRET (gerar uma chave segura)
# - MAILER_SEND_API_KEY (sua chave da MailerSend)
```

### 3. Iniciar Microserviços

```powershell
# Opção 1: Iniciar tudo (recomendado)
.\start-microservices.ps1

# Opção 2: Iniciar sem rebuild (mais rápido)
.\start-microservices.ps1 -SkipBuild

# Opção 3: Iniciar removendo imagens antigas (limpeza completa)
.\start-microservices.ps1 -RemoveImages
```

### 4. Verificar Status

```powershell
# Ver status de todos os containers
docker compose ps

# Ver logs de um serviço específico
docker compose logs -f gateway
```

## 🌐 URLs de Acesso

| Serviço      | URL                    | Descrição                |
| ------------ | ---------------------- | ------------------------ |
| **Gateway**  | http://localhost:3000  | API Gateway principal    |
| **Frontend** | http://localhost:3001  | Portal Web               |
| **Grafana**  | http://localhost:3000  | Dashboards (admin/admin) |
| **Jaeger**   | http://localhost:16686 | Tracing distribuído      |

## 🔧 Comandos Úteis

```powershell
# Parar todos os serviços
docker compose down

# Parar e remover volumes (limpeza completa)
docker compose down -v

# Ver logs em tempo real
docker compose logs -f

# Reiniciar um serviço específico
docker compose restart gateway

# Rebuild de um serviço
docker compose build gateway
docker compose up -d gateway
```

## 🆘 Problemas Comuns

### Docker não encontrado

- Instale o Docker Desktop: https://www.docker.com/products/docker-desktop/
- Reinicie o computador após a instalação
- Inicie o Docker Desktop

### Porta já em uso

```powershell
# Verificar processos usando as portas
netstat -ano | findstr :3000

# Parar processo específico (substitua PID)
taskkill /PID <PID> /F
```

### Containers não iniciam

```powershell
# Ver logs de erro
docker compose logs [nome-do-serviço]

# Verificar recursos do Docker
docker system df
docker system prune  # Limpar recursos não utilizados
```

## 📊 Monitoramento

- **Health Checks**: http://localhost:3000/health
- **Métricas**: http://localhost:9090 (Prometheus)
- **Dashboards**: http://localhost:3000 (Grafana)
- **Tracing**: http://localhost:16686 (Jaeger)

## 🔐 Configuração de Segurança

No arquivo `.env`, configure:

- `JWT_SECRET`: Chave secreta forte para JWT
- `MAILER_SEND_API_KEY`: Sua chave da API MailerSend

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs: `docker compose logs -f`
2. Consulte o arquivo `DOCKER_SETUP.md` para mais detalhes
3. Verifique se todos os pré-requisitos estão atendidos
