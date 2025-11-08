# 🔒 Configuração SSL/TLS - Sistema Totem

## 📋 Visão Geral

Este documento explica como configurar SSL/TLS (HTTPS) para o sistema totem CheckIn Express, garantindo comunicação segura entre o frontend e os microsserviços.

## 🎯 Objetivos

- ✅ **Criptografar** toda comunicação HTTP
- ✅ **Redirecionar** HTTP para HTTPS automaticamente
- ✅ **Configurar** certificados para desenvolvimento e produção
- ✅ **Implementar** headers de segurança
- ✅ **Garantir** conformidade com LGPD

---

## 🚀 Configuração Rápida

### **1. Executar Setup Automático**
```bash
cd totem-microservices
chmod +x ssl/setup-ssl.sh
./ssl/setup-ssl.sh
```

### **2. Configuração Manual**
```bash
# Criar diretórios
mkdir -p ssl/{certs,private,conf}

# Gerar certificados (se OpenSSL disponível)
openssl genrsa -out ssl/private/totem.key 2048
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem.crt -days 365

# Iniciar com SSL
docker-compose -f docker-compose.ssl.yml up -d
```

---

## 📁 Estrutura de Arquivos SSL

```
totem-microservices/
├── ssl/
│   ├── certs/
│   │   ├── totem.crt          # Certificado principal
│   │   ├── totem-dev.crt      # Certificado desenvolvimento
│   │   └── totem-prod.crt     # Certificado produção
│   ├── private/
│   │   └── totem.key          # Chave privada
│   ├── conf/
│   │   └── totem.conf         # Configuração OpenSSL
│   ├── generate-ssl.sh        # Script geração (Linux/macOS)
│   ├── generate-ssl.ps1       # Script geração (Windows)
│   └── setup-ssl.sh           # Setup completo
├── nginx/
│   └── nginx-ssl.conf         # Configuração Nginx SSL
├── api-gateway/
│   └── kong-ssl.yml           # Configuração Kong SSL
└── docker-compose.ssl.yml     # Docker Compose SSL
```

---

## 🔧 Configurações Detalhadas

### **1. Nginx SSL (nginx/nginx-ssl.conf)**

#### **Características:**
- ✅ **Redirecionamento** HTTP → HTTPS
- ✅ **TLS 1.2/1.3** apenas
- ✅ **Headers de segurança** (HSTS, CSP, etc.)
- ✅ **Proxy reverso** para Kong e Frontend
- ✅ **WebSocket** suporte
- ✅ **Cache** para arquivos estáticos

#### **Portas:**
- `80` → Redireciona para HTTPS
- `443` → HTTPS principal
- `8443` → HTTPS desenvolvimento

### **2. Kong SSL (api-gateway/kong-ssl.yml)**

#### **Características:**
- ✅ **HTTPS** obrigatório
- ✅ **CORS** configurado para HTTPS
- ✅ **Rate limiting** com Redis
- ✅ **JWT** autenticação
- ✅ **WebSocket** suporte

### **3. Docker Compose SSL (docker-compose.ssl.yml)**

#### **Características:**
- ✅ **Nginx** como proxy SSL
- ✅ **Kong** com HTTPS
- ✅ **Todos os serviços** configurados
- ✅ **Health checks** SSL
- ✅ **Volumes** persistentes

---

## 🌐 URLs e Endpoints

### **Desenvolvimento:**
- 🌐 **Frontend**: https://totem.local
- 🔌 **API Gateway**: https://totem.local/api
- 📊 **Admin Kong**: http://localhost:8001
- 🔍 **Health Check**: https://totem.local/health

### **Produção:**
- 🌐 **Frontend**: https://totem.hotel.com
- 🔌 **API Gateway**: https://totem.hotel.com/api
- 📊 **Admin Kong**: https://admin.totem.hotel.com
- 🔍 **Health Check**: https://totem.hotel.com/health

---

## 🔐 Certificados SSL

### **Desenvolvimento (Certificados Auto-assinados)**

#### **Gerar:**
```bash
# Chave privada
openssl genrsa -out ssl/private/totem.key 2048

# Certificado
openssl req -new -x509 -key ssl/private/totem.key \
  -out ssl/certs/totem.crt -days 365 \
  -config ssl/conf/totem.conf -extensions v3_req
```

#### **Configurar Hosts:**
```bash
# Adicionar ao /etc/hosts (Linux/macOS) ou C:\Windows\System32\drivers\etc\hosts (Windows)
127.0.0.1 totem.local
127.0.0.1 dev.totem.local
```

### **Produção (Certificados Válidos)**

#### **Opção 1: Let's Encrypt (Gratuito)**
```bash
# Instalar Certbot
sudo apt install certbot

# Gerar certificado
sudo certbot certonly --standalone -d totem.hotel.com

# Copiar certificados
sudo cp /etc/letsencrypt/live/totem.hotel.com/fullchain.pem ssl/certs/totem.crt
sudo cp /etc/letsencrypt/live/totem.hotel.com/privkey.pem ssl/private/totem.key

# Renovação automática
sudo crontab -e
# Adicionar: 0 12 * * * /usr/bin/certbot renew --quiet
```

#### **Opção 2: Certificados Comerciais**
```bash
# Comprar de uma CA (DigiCert, GlobalSign, etc.)
# Baixar certificado e chave
# Copiar para ssl/certs/ e ssl/private/
```

---

## 🧪 Testes SSL

### **1. Teste Manual**
```bash
# Testar HTTPS
curl -k https://totem.local/health

# Testar redirecionamento
curl -I http://totem.local/health

# Verificar certificado
openssl s_client -connect totem.local:443 -servername totem.local
```

### **2. Teste Automático**
```bash
# Executar script de teste
./ssl/test-ssl.sh
```

### **3. Validação Online**
- 🔍 **SSL Labs**: https://www.ssllabs.com/ssltest/
- 🔍 **SSL Checker**: https://www.sslchecker.com/
- 🔍 **Mozilla Observatory**: https://observatory.mozilla.org/

---

## 🔧 Troubleshooting

### **Problemas Comuns:**

#### **1. "Certificate not trusted"**
```bash
# Solução: Aceitar certificado auto-assinado no navegador
# Ou adicionar certificado às autoridades confiáveis
```

#### **2. "Connection refused"**
```bash
# Verificar se containers estão rodando
docker-compose -f docker-compose.ssl.yml ps

# Verificar logs
docker-compose -f docker-compose.ssl.yml logs nginx-proxy
```

#### **3. "DNS resolution failed"**
```bash
# Verificar arquivo hosts
cat /etc/hosts | grep totem.local

# Ou usar IP direto
curl -k https://127.0.0.1/health
```

#### **4. "OpenSSL not found"**
```bash
# Linux
sudo apt install openssl

# macOS
brew install openssl

# Windows
# Baixar de: https://slproweb.com/products/Win32OpenSSL.html
```

---

## 📊 Monitoramento SSL

### **1. Logs Nginx**
```bash
# Acessar logs
docker exec -it nginx-ssl-proxy tail -f /var/log/nginx/totem-ssl.log

# Logs de erro
docker exec -it nginx-ssl-proxy tail -f /var/log/nginx/totem-ssl-error.log
```

### **2. Logs Kong**
```bash
# Acessar logs
docker exec -it kong-ssl-gateway kong health

# Logs de acesso
docker exec -it kong-ssl-gateway tail -f /var/log/kong/access.log
```

### **3. Métricas SSL**
- ✅ **Tempo de resposta** HTTPS
- ✅ **Taxa de erro** SSL
- ✅ **Renovação** de certificados
- ✅ **Uso de ciphers** TLS

---

## 🚀 Deploy em Produção

### **1. Checklist Pré-Deploy**
- [ ] Certificados válidos configurados
- [ ] DNS apontando para servidor
- [ ] Firewall configurado (80, 443, 8443)
- [ ] Backup dos certificados
- [ ] Monitoramento configurado

### **2. Deploy**
```bash
# Parar ambiente atual
docker-compose down

# Backup certificados
cp -r ssl ssl.backup.$(date +%Y%m%d)

# Configurar certificados de produção
# ... (copiar certificados válidos)

# Iniciar com SSL
docker-compose -f docker-compose.ssl.yml up -d

# Verificar status
docker-compose -f docker-compose.ssl.yml ps
```

### **3. Pós-Deploy**
```bash
# Testar SSL
curl -I https://totem.hotel.com/health

# Verificar certificado
openssl s_client -connect totem.hotel.com:443 -servername totem.hotel.com

# Configurar renovação automática
sudo crontab -e
# Adicionar: 0 12 * * * /usr/bin/certbot renew --quiet && docker-compose -f docker-compose.ssl.yml restart nginx-proxy
```

---

## 📝 Configurações de Segurança

### **Headers Implementados:**
- ✅ **HSTS** (Strict-Transport-Security)
- ✅ **X-Frame-Options** (DENY)
- ✅ **X-Content-Type-Options** (nosniff)
- ✅ **X-XSS-Protection** (1; mode=block)
- ✅ **Referrer-Policy** (strict-origin-when-cross-origin)
- ✅ **CSP** (Content-Security-Policy)

### **Ciphers TLS:**
- ✅ **TLS 1.2** e **TLS 1.3** apenas
- ✅ **ECDHE** ciphers preferidos
- ✅ **AES-GCM** para criptografia
- ✅ **SHA-384/512** para integridade

### **Configurações Kong:**
- ✅ **Rate limiting** por IP
- ✅ **JWT** autenticação
- ✅ **CORS** restritivo
- ✅ **Request size** limiting

---

## 🎯 Próximos Passos

### **Para Desenvolvimento:**
1. ✅ Executar `./ssl/setup-ssl.sh`
2. ✅ Acessar https://totem.local
3. ✅ Configurar Azure Face API
4. ✅ Testar todas as funcionalidades

### **Para Produção:**
1. ✅ Configurar DNS
2. ✅ Obter certificados válidos
3. ✅ Configurar firewall
4. ✅ Implementar monitoramento
5. ✅ Configurar backup automático

---

## 📞 Suporte

### **Documentação:**
- 📚 **Nginx SSL**: https://nginx.org/en/docs/http/configuring_https_servers.html
- 📚 **Kong SSL**: https://docs.konghq.com/gateway/latest/configure/ssl/
- 📚 **Let's Encrypt**: https://letsencrypt.org/docs/

### **Comandos Úteis:**
```bash
# Verificar certificado
openssl x509 -in ssl/certs/totem.crt -text -noout

# Verificar chave privada
openssl rsa -in ssl/private/totem.key -check

# Testar SSL
curl -vI https://totem.local/health

# Verificar ciphers
nmap --script ssl-enum-ciphers -p 443 totem.local
```

---

**🎉 SSL/TLS configurado com sucesso! Sistema seguro e pronto para produção.**
