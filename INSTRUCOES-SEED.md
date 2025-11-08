# 🌱 Instruções para Popular o Banco de Dados

## 📋 Pré-requisitos

1. Docker rodando
2. Todos os serviços up
3. Node.js e npm instalados

## 🚀 Passo a Passo

### 1. Popular Hotéis e Quartos (Hotel Management Service)

```powershell
cd hotel-portal-microservices/hotel-management-service
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

**O que será criado:**
- ✅ 3 Hotéis (SP, RJ, BSB)
- ✅ 90 Quartos (30 por hotel)
- ✅ 1 Rede de Hotéis
- ✅ 1 Usuário Admin

### 2. Popular Reservas e Hóspedes (Booking Service)

```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

**Ou manualmente:**
```powershell
cd hotel-portal-microservices/booking-service
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

**O que será criado:**
- ✅ 3 Tipos de Quartos
- ✅ 30 Quartos (vinculados aos hotéis)
- ✅ 5 Hóspedes
- ✅ 5 Reservas (3 para check-in, 2 para check-out)
- ✅ 4 Consumos

## 📝 Anotações Importantes

### IDs das Reservas

Após executar o seed, anote os IDs das reservas exibidos no console. Exemplo:

```
🔑 ID da Reserva: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### Formato do QR Code

O QR Code deve conter um JSON com:

```json
{
  "reservationCode": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "cpf": "123.456.789-00"
}
```

### Código Manual

Para entrada manual no totem, use os primeiros 8 caracteres do ID em MAIÚSCULAS:

```
ID completo: a1b2c3d4-e5f6-7890-abcd-ef1234567890
Código manual: A1B2C3D4
```

## 🧪 Dados de Teste Criados

### Reservas para Check-in (Status: confirmed)

1. **João Silva** - Hotel SP
   - CPF: `123.456.789-00`
   - Check-in: Hoje
   - Quarto: 101
   - Valor: R$ 1.050,00

2. **Maria Santos** - Hotel RJ
   - CPF: `987.654.321-00`
   - Check-in: Hoje
   - Quarto: 201
   - Valor: R$ 1.750,00

3. **Carlos Oliveira** - Hotel BSB
   - CPF: `456.789.123-00`
   - Check-in: Hoje
   - Quarto: 301
   - Valor: R$ 3.150,00

### Reservas para Check-out (Status: checked-in)

4. **Ana Costa** - Hotel SP
   - CPF: `321.654.987-00`
   - Check-out: Amanhã
   - Quarto: 102
   - Diária: R$ 600,00
   - Consumos: R$ 150,00
   - **Total: R$ 750,00**

5. **Pedro Almeida** - Hotel RJ
   - CPF: `789.123.456-00`
   - Check-out: Hoje
   - Quarto: 202
   - Diária: R$ 1.500,00
   - Consumos: R$ 290,00
   - **Total: R$ 1.790,00**

## ✅ Validações Implementadas

O totem agora valida:

1. **Existência da Reserva**
   - ✅ Reserva deve existir no banco
   - ❌ ID inválido = erro

2. **CPF do Hóspede**
   - ✅ CPF do QR Code deve corresponder ao hóspede
   - ❌ CPF diferente = erro

3. **Status da Reserva**
   - **Check-in:** status deve ser `confirmed`
   - **Check-out:** status deve ser `checked-in`
   - ❌ Status inválido = erro

4. **Data de Check-in/out**
   - ✅ Verifica se está na data correta
   - ❌ Muito cedo/tarde = aviso

## 🔧 Comandos Úteis

### Verificar Dados no Banco

```powershell
cd hotel-portal-microservices/booking-service
npm run prisma:studio
```

Isso abrirá o Prisma Studio no navegador para visualizar os dados.

### Limpar e Popular Novamente

```powershell
cd hotel-portal-microservices/booking-service
npm run prisma:migrate -- --force
npm run prisma:seed
```

### Verificar Logs do Serviço

```powershell
docker logs booking-service -f
```

## 🐛 Troubleshooting

### Erro: "Cannot find module"

```powershell
npm install
npm run prisma:generate
```

### Erro: "Database connection"

Verificar se o Docker está rodando:
```powershell
docker ps | Select-String "postgres"
```

### Erro: "Column not found"

Aplicar migrações:
```powershell
npm run prisma:migrate
```

### Seed não cria os hotéis

Execute primeiro o seed do Hotel Management Service:
```powershell
cd hotel-portal-microservices/hotel-management-service
npm run prisma:seed
```

## 📞 Testando no Totem

1. Abra o totem no dispositivo
2. Escolha "Check-in" ou "Check-out"
3. **Opção 1:** Escaneie QR Code com JSON
4. **Opção 2:** Digite código manual (8 primeiros caracteres)
5. Sistema validará:
   - ✅ Reserva existe
   - ✅ CPF corresponde
   - ✅ Status válido
   - ✅ Data correta
6. Prossiga para validação facial

## 🎉 Sucesso!

Se tudo funcionou, você verá:
- ✅ Reservas criadas no console
- ✅ IDs exibidos para uso
- ✅ Totem valida reservas corretamente
- ✅ Facial só aparece se reserva válida

## 📚 Documentação Adicional

- [`POPULAR-BANCO-DADOS.md`](./POPULAR-BANCO-DADOS.md) - Guia completo
- [`hotel-portal-microservices/booking-service/prisma/seed.ts`](./hotel-portal-microservices/booking-service/prisma/seed.ts) - Código do seed


