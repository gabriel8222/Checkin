# 🧪 Como Testar o Sistema do Totem

## 📋 Passo a Passo Completo

### 1️⃣ Popular o Banco de Dados (Backend)

Os dados de teste ficam no **banco do backend** (aplicativo mobile), não nos microserviços!

```powershell
# Navegue até a pasta do backend
cd CheckInExpress/backend

# Execute o script de seed
.\seed-database.ps1
```

**O que será criado:**
- ✅ 3 Hotéis com API Keys
- ✅ 6 Quartos disponíveis
- ✅ 3 Hóspedes com identidades verificadas
- ✅ 3 Templates faciais (Azure Face API)
- ✅ 3 Reservas ativas (2 para hoje)
- ✅ 3 QR Codes válidos

---

### 2️⃣ Iniciar o Backend (PostgreSQL)

```powershell
cd CheckInExpress/backend
docker-compose up -d postgres
```

Aguarde 15-30 segundos para o PostgreSQL inicializar.

---

### 3️⃣ Iniciar Microserviços do Totem

**Session Service:**
```powershell
cd CheckInExpress/totem-microservices/session-service
$env:DATABASE_URL = "postgresql://postgres:postgres123@localhost:5434/sessions_db?schema=public"
npm run start:dev
```

**Validation Service (outro terminal):**
```powershell
cd CheckInExpress/totem-microservices/validation-service
npm run start:dev
```

**Facial Service (outro terminal):**
```powershell
cd CheckInExpress/totem-microservices/facial-service
npm run start:dev
```

---

### 4️⃣ Iniciar o Frontend (Expo Go)

```powershell
cd CheckInExpress/totem-microservices/totem-frontend
npm start
```

Escaneie o QR Code no Expo Go do seu celular.

---

### 5️⃣ Configurar o Totem

Quando o app abrir pela primeira vez:

1. **Selecione o Hotel:** Hotel Paradise Resort
2. **Insira a API Key:** `PARADISE_API_KEY_2024_PROD_XYZ123`
3. **Confirme a Configuração**

✅ O totem agora está vinculado ao Paradise Resort!

---

### 6️⃣ Testar Validação de QR Code

1. Na tela principal, toque em **"Check-in"**
2. Digite o QR Code: `QRCODE-JOAO-RES001-2024`
3. Toque em **"Validar"**

**Resultado esperado:**
- ✅ QR Code validado com sucesso
- ✅ Dados do hóspede: João Silva Santos
- ✅ Reserva: RES-PARA-2024-001
- ✅ Quarto: 101
- ✅ Avança para reconhecimento facial

---

### 7️⃣ Testar Reconhecimento Facial

1. Permita acesso à câmera
2. Posicione o rosto na área indicada
3. Capture a imagem
4. Aguarde o processamento

**Resultado esperado:**
- ✅ Face detectada
- ✅ Match com template do banco
- ✅ Confiança: >= 95%
- ✅ Check-in completado

---

### 8️⃣ Testar Filtragem por Hotel (Erro Esperado)

1. Digite o QR Code: `QRCODE-PEDRO-RES001-2024`
2. Toque em **"Validar"**

**Resultado esperado:**
- ❌ Erro: "QR Code não pertence a este hotel"
- ❌ Não avança (segurança funcionando!)

---

## 📊 Dados de Teste Disponíveis

### Hotéis
| Nome                      | API Key                              |
|---------------------------|--------------------------------------|
| Hotel Paradise Resort     | `PARADISE_API_KEY_2024_PROD_XYZ123` |
| Hotel Cidade Maravilhosa  | `CIDADE_API_KEY_2024_PROD_ABC456`   |
| Hotel Golden Beach        | `GOLDEN_API_KEY_2024_PROD_DEF789`   |

### QR Codes
| QR Code                     | Hóspede             | Hotel              | Check-in |
|-----------------------------|---------------------|--------------------|----------|
| QRCODE-JOAO-RES001-2024     | João Silva Santos   | Paradise Resort    | HOJE     |
| QRCODE-MARIA-RES002-2024    | Maria Oliveira Costa| Paradise Resort    | AMANHÃ   |
| QRCODE-PEDRO-RES001-2024    | Pedro Souza Lima    | Cidade Maravilhosa | HOJE     |

### Templates Faciais
| Hóspede              | Face Template                                        | Confiança |
|----------------------|-----------------------------------------------------|-----------|
| João Silva Santos    | FACE_TEMPLATE_JOAO_BASE64_ENCODED_AZURE_FACE_ID...  | 98%       |
| Maria Oliveira Costa | FACE_TEMPLATE_MARIA_BASE64_ENCODED_AZURE_FACE_ID... | 96%       |
| Pedro Souza Lima     | FACE_TEMPLATE_PEDRO_BASE64_ENCODED_AZURE_FACE_ID... | 97%       |

---

## 🔧 Troubleshooting

### Problema: "Não foi possível conectar à API"
**Solução:** Verifique se todos os microserviços estão rodando:
```powershell
# Session Service deve estar em: http://localhost:3001
# Validation Service: http://localhost:3002
# Facial Service: http://localhost:3003
```

### Problema: "API Key inválida"
**Solução:** Verifique se o seed foi executado no **backend**:
```powershell
cd CheckInExpress/backend
npm run db:seed
```

### Problema: "QR Code não encontrado"
**Solução:** Verifique se os dados existem no banco:
```powershell
$env:PGPASSWORD = "postgres123"
psql -h localhost -p 5432 -U postgres -d checkin_express -c "SELECT code FROM qr_codes WHERE is_active = true;"
```

### Problema: Expo não carrega
**Solução:** 
1. Pare o processo (Ctrl+C)
2. Limpe o cache: `npx expo start -c`
3. Reinstale dependências: `npm install`

---

## 📚 Documentos Adicionais

- **DADOS_TESTE_RAPIDO.md** - Referência rápida de todos os dados
- **GUIA_TESTES_COMPLETO.md** - Guia detalhado com todos os cenários
- **STATUS_IMPLEMENTACAO_FINAL.md** - Status completo da implementação
- **MODULO_VINCULACAO_HOTEIS_FINAL.md** - Documentação do módulo de vinculação

---

## ✅ Checklist de Testes

- [ ] Banco de dados populado (backend)
- [ ] PostgreSQL rodando (porta 5432 e 5434)
- [ ] Session Service rodando (porta 3001)
- [ ] Validation Service rodando (porta 3002)
- [ ] Facial Service rodando (porta 3003)
- [ ] Expo Go frontend rodando
- [ ] Configuração do totem concluída
- [ ] QR Code validado com sucesso
- [ ] Reconhecimento facial funcionando
- [ ] Filtragem por hotel funcionando

---

**🎯 Status:** Pronto para testes completos!  
**📅 Data:** 18/10/2024  
**✨ Versão:** 1.0

