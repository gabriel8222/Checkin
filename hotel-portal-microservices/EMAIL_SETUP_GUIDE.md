# 📧 Guia de Configuração de Email - CheckIn Express

## 🚀 Configuração do Gmail com App Password

### 1. **Habilitar Autenticação de 2 Fatores**
1. Acesse [myaccount.google.com](https://myaccount.google.com)
2. Vá em **Segurança** → **Verificação em duas etapas**
3. Siga as instruções para habilitar

### 2. **Gerar Senha de App**
1. Ainda em **Segurança**, procure por **Senhas de app**
2. Selecione **App** → **Outro (nome personalizado)**
3. Digite: `CheckIn Express`
4. **Copie a senha gerada** (16 caracteres)

### 3. **Configurar Variáveis de Ambiente**

Crie/edite o arquivo `.env` em `communication-service/.env`:

```bash
# Email Configuration (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=seu-email@gmail.com
EMAIL_PASS=sua-senha-de-app-gmail-16-caracteres
EMAIL_FROM_NAME=CheckIn Express
```

**Substitua:**
- `seu-email@gmail.com` pelo seu email do Gmail
- `sua-senha-de-app-gmail-16-caracteres` pela senha de app gerada

### 4. **Exemplo Completo do .env**

```bash
# Communication Service Environment Variables
NODE_ENV=development
PORT=4008

# Database
DATABASE_URL=postgresql://postgres:123456@localhost:5432/communication_db?schema=public

# Email Configuration (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=admin@meuhotel.com
EMAIL_PASS=abcd efgh ijkl mnop
EMAIL_FROM_NAME=CheckIn Express

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4008
```

## 🧪 Testar Configuração

### 1. **Testar Conexão**
```bash
curl -X GET http://localhost:4008/api/v1/email/verify
```

### 2. **Enviar Email de Teste**
```bash
curl -X POST http://localhost:4008/api/v1/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "seu-email@gmail.com"}'
```

## 📋 Funcionalidades Implementadas

### ✅ **Sistema de Usuários Completo**
- ✅ Criar usuário com email de convite
- ✅ Senha temporária gerada automaticamente
- ✅ Link de ativação com token seguro
- ✅ Reenviar convite por email
- ✅ Ativar/desativar usuários
- ✅ Editar informações do usuário

### ✅ **Email de Convite**
- ✅ Template HTML profissional
- ✅ Senha temporária incluída
- ✅ Link de ativação único
- ✅ Informações do hotel e função
- ✅ Instruções de uso

### ✅ **Segurança**
- ✅ Token de ativação com expiração (24h)
- ✅ Hash SHA-256 para senhas
- ✅ Validação de email único
- ✅ Verificação de token válido

## 🎯 Como Usar

### 1. **Adicionar Usuário**
1. Acesse `/users` no portal
2. Clique em **"Adicionar Usuário"**
3. Preencha: Nome, Email, Função
4. Clique em **"Adicionar"**
5. ✅ Usuário recebe email automaticamente

### 2. **Reenviar Convite**
1. Na lista de usuários
2. Clique em **"Reenviar Convite"** (para usuários inativos)
3. ✅ Novo email é enviado

### 3. **Ativação pelo Usuário**
1. Usuário recebe email
2. Clica no link de ativação
3. Define nova senha forte
4. ✅ Conta ativada e pronta para uso

## 🔧 Solução de Problemas

### **Email não chega**
- Verifique a pasta de spam
- Confirme se a senha de app está correta
- Teste com `curl` primeiro

### **Erro de autenticação**
- Verifique se 2FA está habilitado
- Gere nova senha de app
- Confirme email e senha no .env

### **Token expirado**
- Reenvie convite pelo portal
- Token expira em 24 horas

## 📞 Suporte

Se precisar de ajuda:
1. Verifique os logs do communication-service
2. Teste a conexão de email
3. Confirme as variáveis de ambiente

---

**🎉 Sistema de Usuários com Email Funcionando!**







## 🚀 Configuração do Gmail com App Password

### 1. **Habilitar Autenticação de 2 Fatores**
1. Acesse [myaccount.google.com](https://myaccount.google.com)
2. Vá em **Segurança** → **Verificação em duas etapas**
3. Siga as instruções para habilitar

### 2. **Gerar Senha de App**
1. Ainda em **Segurança**, procure por **Senhas de app**
2. Selecione **App** → **Outro (nome personalizado)**
3. Digite: `CheckIn Express`
4. **Copie a senha gerada** (16 caracteres)

### 3. **Configurar Variáveis de Ambiente**

Crie/edite o arquivo `.env` em `communication-service/.env`:

```bash
# Email Configuration (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=seu-email@gmail.com
EMAIL_PASS=sua-senha-de-app-gmail-16-caracteres
EMAIL_FROM_NAME=CheckIn Express
```

**Substitua:**
- `seu-email@gmail.com` pelo seu email do Gmail
- `sua-senha-de-app-gmail-16-caracteres` pela senha de app gerada

### 4. **Exemplo Completo do .env**

```bash
# Communication Service Environment Variables
NODE_ENV=development
PORT=4008

# Database
DATABASE_URL=postgresql://postgres:123456@localhost:5432/communication_db?schema=public

# Email Configuration (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=admin@meuhotel.com
EMAIL_PASS=abcd efgh ijkl mnop
EMAIL_FROM_NAME=CheckIn Express

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4008
```

## 🧪 Testar Configuração

### 1. **Testar Conexão**
```bash
curl -X GET http://localhost:4008/api/v1/email/verify
```

### 2. **Enviar Email de Teste**
```bash
curl -X POST http://localhost:4008/api/v1/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "seu-email@gmail.com"}'
```

## 📋 Funcionalidades Implementadas

### ✅ **Sistema de Usuários Completo**
- ✅ Criar usuário com email de convite
- ✅ Senha temporária gerada automaticamente
- ✅ Link de ativação com token seguro
- ✅ Reenviar convite por email
- ✅ Ativar/desativar usuários
- ✅ Editar informações do usuário

### ✅ **Email de Convite**
- ✅ Template HTML profissional
- ✅ Senha temporária incluída
- ✅ Link de ativação único
- ✅ Informações do hotel e função
- ✅ Instruções de uso

### ✅ **Segurança**
- ✅ Token de ativação com expiração (24h)
- ✅ Hash SHA-256 para senhas
- ✅ Validação de email único
- ✅ Verificação de token válido

## 🎯 Como Usar

### 1. **Adicionar Usuário**
1. Acesse `/users` no portal
2. Clique em **"Adicionar Usuário"**
3. Preencha: Nome, Email, Função
4. Clique em **"Adicionar"**
5. ✅ Usuário recebe email automaticamente

### 2. **Reenviar Convite**
1. Na lista de usuários
2. Clique em **"Reenviar Convite"** (para usuários inativos)
3. ✅ Novo email é enviado

### 3. **Ativação pelo Usuário**
1. Usuário recebe email
2. Clica no link de ativação
3. Define nova senha forte
4. ✅ Conta ativada e pronta para uso

## 🔧 Solução de Problemas

### **Email não chega**
- Verifique a pasta de spam
- Confirme se a senha de app está correta
- Teste com `curl` primeiro

### **Erro de autenticação**
- Verifique se 2FA está habilitado
- Gere nova senha de app
- Confirme email e senha no .env

### **Token expirado**
- Reenvie convite pelo portal
- Token expira em 24 horas

## 📞 Suporte

Se precisar de ajuda:
1. Verifique os logs do communication-service
2. Teste a conexão de email
3. Confirme as variáveis de ambiente

---

**🎉 Sistema de Usuários com Email Funcionando!**












