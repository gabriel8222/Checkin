# 📊 Popular Banco de Dados - CheckIn Express

## 🎯 Objetivo

Popular o banco de dados com:
- ✅ 3 Hotéis (SP, RJ, BSB)
- ✅ 3 Tipos de quartos (Standard, Deluxe, Suite)
- ✅ 30 Quartos (10 por hotel)
- ✅ 5 Hóspedes de teste
- ✅ 5 Reservas (3 para check-in, 2 para check-out)
- ✅ 4 Consumos de teste

## 🚀 Como Executar

### Opção 1: PowerShell Script (Recomendado)

```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

### Opção 2: Comandos Manuais

```powershell
cd hotel-portal-microservices/booking-service
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## 📋 Dados Criados

### 🏨 Hotéis

1. **Hotel CheckIn Express São Paulo**
   - CNPJ: 12.345.678/0001-90
   - Endereço: Av. Paulista, 1000 - São Paulo, SP

2. **Hotel CheckIn Express Rio de Janeiro**
   - CNPJ: 98.765.432/0001-10
   - Endereço: Av. Atlântica, 500 - Rio de Janeiro, RJ

3. **Hotel CheckIn Express Brasília**
   - CNPJ: 11.222.333/0001-44
   - Endereço: SHS Quadra 6, Conjunto A - Brasília, DF

### 👤 Hóspedes

1. **João Silva** - CPF: 123.456.789-00 (SP)
2. **Maria Santos** - CPF: 987.654.321-00 (RJ)
3. **Carlos Oliveira** - CPF: 456.789.123-00 (BSB)
4. **Ana Costa** - CPF: 321.654.987-00 (SP)
5. **Pedro Almeida** - CPF: 789.123.456-00 (RJ)

### 📅 Reservas

#### Check-in Disponível (Status: confirmed)

1. **Reserva #1 - João Silva (SP)**
   - Hotel: CheckIn Express São Paulo
   - Quarto: 101 (Standard)
   - Check-in: Hoje
   - Check-out: Daqui a 7 dias
   - Valor: R$ 1.050,00

2. **Reserva #2 - Maria Santos (RJ)**
   - Hotel: CheckIn Express Rio de Janeiro
   - Quarto: 201 (Deluxe)
   - Check-in: Hoje
   - Check-out: Daqui a 7 dias
   - Valor: R$ 1.750,00

3. **Reserva #3 - Carlos Oliveira (BSB)**
   - Hotel: CheckIn Express Brasília
   - Quarto: 301 (Suite)
   - Check-in: Hoje
   - Check-out: Daqui a 7 dias
   - Valor: R$ 3.150,00

#### Check-out Disponível (Status: checked-in)

4. **Reserva #4 - Ana Costa (SP)**
   - Hotel: CheckIn Express São Paulo
   - Quarto: 102 (Standard)
   - Check-in: 3 dias atrás
   - Check-out: Amanhã
   - Valor: R$ 600,00
   - Consumos: R$ 150,00 (Café + Frigobar)
   - **Total: R$ 750,00**

5. **Reserva #5 - Pedro Almeida (RJ)**
   - Hotel: CheckIn Express Rio de Janeiro
   - Quarto: 202 (Deluxe)
   - Check-in: 5 dias atrás
   - Check-out: Hoje
   - Valor: R$ 1.500,00
   - Consumos: R$ 290,00 (Jantar + Lavanderia)
   - **Total: R$ 1.790,00**

## 🧪 Códigos para Teste no Totem

### Para QR Code (Formato JSON)

#### Check-in:
```json
{"reservationCode":"[ID_GERADO]","cpf":"123.456.789-00"}
{"reservationCode":"[ID_GERADO]","cpf":"987.654.321-00"}
{"reservationCode":"[ID_GERADO]","cpf":"456.789.123-00"}
```

#### Check-out:
```json
{"reservationCode":"[ID_GERADO]","cpf":"321.654.987-00"}
{"reservationCode":"[ID_GERADO]","cpf":"789.123.456-00"}
```

### Para Código Manual

Os IDs completos serão exibidos no final da execução do seed. Use os primeiros 8 caracteres em MAIÚSCULAS.

**Exemplo:** Se o ID for `a1b2c3d4-e5f6-7890-abcd-ef1234567890`, use `A1B2C3D4`

## ✅ Validação no Totem

Após popular o banco, o totem irá:

1. **Validar QR Code/Código Manual**
   - ✅ Verificar se a reserva existe
   - ✅ Verificar se o CPF corresponde ao hóspede
   - ✅ Verificar se o status é válido para a operação
   - ✅ Verificar se a data de check-in/out está correta

2. **Check-in**
   - ✅ Status deve ser `confirmed`
   - ✅ Data de check-in deve ser hoje ou no passado
   - ❌ Bloqueia se já fez check-in

3. **Check-out**
   - ✅ Status deve ser `checked-in`
   - ✅ Deve ter check-in registrado
   - ✅ Busca consumos pendentes
   - ❌ Bloqueia se ainda não fez check-in

## 🔧 Troubleshooting

### Erro: "Cannot find module '@prisma/client'"

```powershell
npm install
npm run prisma:generate
```

### Erro: "Column not found"

```powershell
npm run prisma:migrate
```

### Erro: "Database connection failed"

Verifique se o Docker está rodando:
```powershell
docker ps | Select-String "postgres"
```

### Limpar e Popular Novamente

```powershell
npm run prisma:migrate -- --force
npm run prisma:seed
```

## 📊 Estrutura do Banco Após Seed

```
Hotels: 3
├── Rooms: 30 (10 por hotel)
├── Bookings: 5
│   ├── confirmed: 3 (disponíveis para check-in)
│   └── checked-in: 2 (disponíveis para check-out)
├── Guests: 5
├── Consumptions: 4 (vinculados às reservas checked-in)
└── RoomTypes: 3
```

## 🎉 Próximos Passos

1. ✅ Executar seed
2. ✅ Anotar IDs das reservas
3. ✅ Testar no totem com QR Code
4. ✅ Testar no totem com código manual
5. ✅ Verificar validação facial
6. ✅ Verificar impressão de cartão
7. ✅ Verificar dados de checkout

## 📝 Notas

- Os IDs das reservas são UUID v4
- CPFs são fictícios para testes
- Consumos são criados automaticamente
- Datas são relativas à data de execução do seed
- Todos os dados podem ser limpos e recriados


