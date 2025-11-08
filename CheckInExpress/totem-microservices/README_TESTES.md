# 🧪 Sistema de Testes - CheckInExpress Totem

## 📌 Visão Geral

Este documento explica como configurar e executar testes completos do sistema de totem do CheckInExpress.

---

## 🎯 Arquitetura de Dados

```
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Mobile App)                     │
│                  PostgreSQL - Porta 5432                    │
│                                                             │
│  • Hotéis com API Keys                                     │
│  • Hóspedes e Identidades                                  │
│  • Reservas e QR Codes                                     │
│  • Templates Faciais (Azure)                               │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │
                    ┌───────┴───────┐
                    │   CONSULTA    │
                    │   (Read-Only) │
                    └───────┬───────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                 TOTEM MICROSERVICES                         │
│                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────┐ │
│  │ Session Service │  │ Validation Svc  │  │ Facial Svc │ │
│  │   Porta 3001    │  │   Porta 3002    │  │ Porta 3003 │ │
│  │                 │  │                 │  │            │ │
│  │ • Gerencia      │  │ • Valida QR     │  │ • Azure    │ │
│  │   sessões       │  │   Codes         │  │   Face API │ │
│  │ • Estado local  │  │ • Consulta      │  │ • Match    │ │
│  │ • PostgreSQL    │  │   backend       │  │   faces    │ │
│  │   5434          │  │                 │  │            │ │
│  └─────────────────┘  └─────────────────┘  └────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │
                            │
                    ┌───────┴───────┐
                    │   FRONTEND    │
                    │   Expo Go     │
                    │   React Native│
                    └───────────────┘
```

---

## 🚀 Quick Start

### 1. Popular Dados de Teste
```powershell
cd CheckInExpress/backend
.\seed-database.ps1
```

### 2. Iniciar Serviços
```powershell
# Backend PostgreSQL
cd CheckInExpress/backend
docker-compose up -d postgres

# Session Service (novo terminal)
cd CheckInExpress/totem-microservices/session-service
$env:DATABASE_URL = "postgresql://postgres:postgres123@localhost:5434/sessions_db?schema=public"
npm run start:dev

# Validation Service (novo terminal)
cd CheckInExpress/totem-microservices/validation-service
npm run start:dev

# Facial Service (novo terminal)
cd CheckInExpress/totem-microservices/facial-service
npm run start:dev

# Frontend (novo terminal)
cd CheckInExpress/totem-microservices/totem-frontend
npm start
```

### 3. Configurar Totem
- **Hotel:** Hotel Paradise Resort
- **API Key:** `PARADISE_API_KEY_2024_PROD_XYZ123`

### 4. Testar
- **QR Code:** `QRCODE-JOAO-RES001-2024`
- **Hóspede:** João Silva Santos
- **Resultado:** ✅ Check-in completo

---

## 📚 Documentação Disponível

| Documento                            | Descrição                                      |
|--------------------------------------|------------------------------------------------|
| **COMO_TESTAR.md**                   | ⭐ Guia passo a passo completo                |
| **DADOS_TESTE_RAPIDO.md**            | Referência rápida de dados de teste           |
| **GUIA_TESTES_COMPLETO.md**          | Todos os cenários de teste detalhados         |
| **STATUS_IMPLEMENTACAO_FINAL.md**    | Status completo da implementação              |
| **MODULO_VINCULACAO_HOTEIS_FINAL.md**| Documentação do módulo de vinculação          |

---

## 🔑 Dados de Teste Principais

### Hotel Principal (Para Configuração)
```
Nome: Hotel Paradise Resort
ID: 550e8400-e29b-41d4-a716-446655440001
API Key: PARADISE_API_KEY_2024_PROD_XYZ123
```

### QR Code Principal (Teste de Sucesso)
```
Code: QRCODE-JOAO-RES001-2024
Hóspede: João Silva Santos
Reserva: RES-PARA-2024-001
Hotel: Paradise Resort (mesmo do totem ✅)
Check-in: HOJE
```

### QR Code Secundário (Teste de Erro)
```
Code: QRCODE-PEDRO-RES001-2024
Hóspede: Pedro Souza Lima
Reserva: RES-CIDA-2024-001
Hotel: Cidade Maravilhosa (diferente do totem ❌)
Check-in: HOJE
```

---

## 🎯 Cenários de Teste

| # | Cenário                          | Resultado Esperado       |
|---|----------------------------------|--------------------------|
| 1 | Configuração inicial do totem    | ✅ Sucesso              |
| 2 | QR Code válido (mesmo hotel)     | ✅ Validação OK         |
| 3 | QR Code de outro hotel           | ❌ Erro - Rejeitado     |
| 4 | Reconhecimento facial            | ✅ Match >= 95%         |
| 5 | Completar check-in               | ✅ Sessão concluída     |
| 6 | Consultar estatísticas           | ✅ Dados corretos       |

---

## 🔧 Troubleshooting Rápido

| Problema                     | Solução                                          |
|------------------------------|--------------------------------------------------|
| API Key inválida             | Execute o seed no backend                        |
| QR Code não encontrado       | Verifique o banco do backend (porta 5432)        |
| Microserviço não responde    | Verifique se está rodando na porta correta       |
| Expo não carrega             | Limpe o cache: `npx expo start -c`               |
| Erro de conexão com banco    | Reinicie o PostgreSQL: `docker-compose restart postgres` |

---

## 📊 Portas Utilizadas

| Serviço              | Porta | Descrição                          |
|----------------------|-------|------------------------------------|
| Backend PostgreSQL   | 5432  | Banco principal (mobile app)       |
| Session PostgreSQL   | 5434  | Banco do Session Service           |
| Session Service      | 3001  | API do Session Service             |
| Validation Service   | 3002  | API do Validation Service          |
| Facial Service       | 3003  | API do Facial Service              |
| Expo Metro           | 8081  | Bundler do React Native            |

---

## ✅ Checklist Pré-Testes

- [ ] Node.js instalado (v18+)
- [ ] Docker instalado e rodando
- [ ] PostgreSQL containers rodando
- [ ] Seed executado no backend
- [ ] Todos os microserviços iniciados
- [ ] Frontend Expo rodando
- [ ] Expo Go instalado no celular
- [ ] Rede Wi-Fi compartilhada (PC e celular)

---

## 📞 Suporte

Se encontrar problemas:

1. ✅ Verifique o checklist acima
2. 📖 Consulte **COMO_TESTAR.md** para instruções detalhadas
3. 🔍 Verifique os logs dos microserviços
4. 🗄️ Confirme que os dados existem no banco do backend
5. 🔑 Verifique se as API Keys estão corretas

---

## 🎓 Fluxo de Dados Explicado

1. **Seed (backend)** → Insere hotéis, hóspedes, reservas no PostgreSQL (5432)
2. **Totem Frontend** → Configura hotel e API Key (salva localmente)
3. **Session Service** → Cria sessão de check-in (PostgreSQL 5434)
4. **Validation Service** → Consulta QR Code no backend (5432)
5. **Facial Service** → Valida face com Azure e template do backend (5432)
6. **Session Service** → Completa check-in (PostgreSQL 5434)

---

**🎯 Objetivo:** Testar o fluxo completo de check-in automatizado com validação de QR Code e reconhecimento facial!

**✨ Status:** Sistema pronto para testes end-to-end!

**📅 Última Atualização:** 18/10/2024


