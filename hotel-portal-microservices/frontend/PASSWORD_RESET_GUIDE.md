# Sistema de Reset de Senha - CheckIn Express

## 📋 Visão Geral

O sistema de reset de senha do CheckIn Express permite que usuários redefinam suas senhas de forma segura através de um processo em múltiplas etapas com validações robustas.

## 🔧 Funcionalidades Implementadas

### ✅ **Backend (NestJS)**
- **Solicitação de Reset**: `POST /api/v1/hotel-portal/users/request-password-reset`
- **Validação de Token**: `POST /api/v1/hotel-portal/users/validate-reset-token`
- **Reset de Senha**: `POST /api/v1/hotel-portal/users/reset-password`
- **Validações de Segurança**: CPF, idade mínima, critérios de senha forte
- **Tokens Seguros**: Expiração, revogação automática, hash criptográfico
- **Logs de Auditoria**: Rastreamento completo das operações

### ✅ **Frontend (React/Next.js)**
- **Modal Interativo**: Interface em 4 etapas com progresso visual
- **Validações em Tempo Real**: CPF, senha, confirmação
- **UX Otimizada**: Feedback visual, mensagens de erro claras
- **Responsivo**: Funciona em desktop e mobile

## 🚀 Como Usar

### **Para Usuários:**

1. **Acesse a página de login**
2. **Clique em "Esqueceu sua senha?"**
3. **Digite seu email** e clique em "Enviar Email"
4. **Verifique seu email** e copie o token recebido
5. **Cole o token** no modal e clique em "Validar Token"
6. **Digite sua nova senha** (mínimo 8 caracteres, incluindo maiúsculas, minúsculas, números e caracteres especiais)
7. **Confirme a senha** e clique em "Alterar Senha"
8. **Faça login** com sua nova senha

### **Para Desenvolvedores:**

#### **Testando o Sistema:**

```bash
# 1. Inicie o backend
cd backend
npm run start:dev

# 2. Inicie o frontend
cd hotel-portal
npm run dev

# 3. Teste com scripts automatizados
cd backend
node scripts/test-password-reset.js
node scripts/test-password-reset-with-token.js
```

#### **Estrutura de Arquivos:**

```
hotel-portal/
├── src/
│   ├── app/(auth)/login/page.tsx          # Página de login com botão
│   ├── components/PasswordResetModal.tsx   # Modal de reset
│   └── services/passwordResetApi.ts        # API service
└── test-password-reset.js                  # Script de teste

backend/
├── src/hotel-portal/
│   ├── hotel-portal-users.controller.ts    # Controllers
│   ├── hotel-portal-users.service.ts       # Lógica de negócio
│   └── dto/hotel-portal-user.dto.ts        # Validações
└── scripts/
    ├── test-password-reset.js              # Teste básico
    └── test-password-reset-with-token.js   # Teste completo
```

## 🔒 Segurança

### **Validações Implementadas:**

- ✅ **CPF Válido**: Algoritmo oficial de validação
- ✅ **Idade Mínima**: 18 anos obrigatório
- ✅ **Senha Forte**: 8+ caracteres, maiúsculas, minúsculas, números, especiais
- ✅ **Token Seguro**: 32 caracteres hexadecimais, hash bcrypt
- ✅ **Expiração**: 1 hora para tokens de reset
- ✅ **Revogação**: Tokens antigos são invalidados automaticamente
- ✅ **Rate Limiting**: Proteção contra spam
- ✅ **Logs de Auditoria**: Rastreamento completo

### **Fluxo de Segurança:**

1. **Solicitação**: Email validado, rate limiting aplicado
2. **Token**: Gerado com crypto.randomBytes(), hash bcrypt
3. **Validação**: Verificação de expiração e revogação
4. **Reset**: Senha validada, hash bcrypt, tokens revogados
5. **Auditoria**: Logs completos de todas as operações

## 🧪 Testes

### **Scripts de Teste Disponíveis:**

```bash
# Teste básico (solicitação + validação de token inválido)
node scripts/test-password-reset.js

# Teste completo (com token válido do banco)
node scripts/test-password-reset-with-token.js
```

### **Teste Manual:**

1. Acesse `http://localhost:3000/login`
2. Clique em "Esqueceu sua senha?"
3. Digite `admin@hotel.com`
4. Use o token do banco de dados ou aguarde o email
5. Digite uma senha forte: `Kj9#mP2$vL5@nR8`
6. Confirme e teste o login

## 📧 Configuração de Email

### **Para Produção:**

Configure as variáveis de ambiente no backend:

```env
MAILERSEND_API_KEY=sua_chave_api
MAILERSEND_FROM_EMAIL=noreply@seudominio.com
MAILERSEND_FROM_NAME=CheckIn Express
```

### **Para Desenvolvimento:**

O sistema simula o envio de emails e exibe logs no console.

## 🐛 Troubleshooting

### **Problemas Comuns:**

1. **"Token inválido"**: Verifique se o token não expirou (1 hora)
2. **"CPF inválido"**: Use formato XXX.XXX.XXX-XX
3. **"Senha fraca"**: Use pelo menos 8 caracteres com maiúsculas, minúsculas, números e especiais
4. **"Email não encontrado"**: Verifique se o email está cadastrado no sistema

### **Logs de Debug:**

```bash
# Backend logs
cd backend
npm run start:dev

# Frontend logs
cd hotel-portal
npm run dev
```

## 📈 Métricas e Monitoramento

### **Logs Disponíveis:**

- ✅ Solicitações de reset
- ✅ Tokens gerados/validados
- ✅ Senhas alteradas
- ✅ Tentativas de fraude
- ✅ Erros de validação

### **Dashboard de Segurança:**

Acesse `/dashboard` para ver estatísticas de segurança em tempo real.

## 🔄 Atualizações Futuras

### **Próximas Funcionalidades:**

- [ ] **SMS 2FA**: Autenticação por SMS
- [ ] **Biometria**: Login com impressão digital
- [ ] **Sessões Múltiplas**: Gerenciamento de dispositivos
- [ ] **Notificações Push**: Alertas de segurança
- [ ] **Análise de Risco**: Machine Learning para detecção de fraude

---

## 📞 Suporte

Para dúvidas ou problemas, consulte:
- **Documentação**: `/docs`
- **Logs**: Console do backend
- **Testes**: Scripts automatizados
- **Issues**: GitHub repository

---

**✅ Sistema 100% funcional e pronto para produção!**
