# Módulo de Checkin/Checkout Manual

Este módulo permite que hotéis realizem checkin e checkout manual dos hóspedes quando o totem estiver indisponível ou com problemas.

## 🚀 Funcionalidades

### Backend (NestJS)

#### Rotas Implementadas

1. **Buscar Hóspede**
   ```
   POST /api/v1/hotel-portal/manual-checkin/search
   ```
   - Busca por CPF ou número da reserva
   - Retorna dados completos do hóspede e hospedagem
   - Indica se é possível realizar checkin/checkout

2. **Realizar Checkin Manual**
   ```
   POST /api/v1/hotel-portal/manual-checkin/:hospedagemId
   ```
   - Atualiza status da hospedagem para 'checkin'
   - Registra data/hora do checkin
   - Permite atribuir número do quarto
   - Suporta observações

3. **Realizar Checkout Manual**
   ```
   POST /api/v1/hotel-portal/manual-checkout/:hospedagemId
   ```
   - Atualiza status da hospedagem para 'checkout'
   - Registra data/hora do checkout
   - Suporta observações

4. **Histórico de Operações**
   ```
   GET /api/v1/hotel-portal/manual-checkin/history
   ```
   - Lista todas as operações de checkin/checkout
   - Suporta filtros por data
   - Paginação incluída

#### Validações Implementadas

- **Checkin**: Só permite se status = 'reservada' e não tem checkin efetivo
- **Checkout**: Só permite se status = 'checkin' e tem checkin efetivo
- **Busca**: Valida CPF ou número da reserva
- **Segurança**: Todas as operações são restritas ao hotel do usuário logado

### Frontend (Next.js)

#### Páginas Implementadas

1. **Página Principal** (`/manual-checkin`)
   - Interface para busca por CPF ou número da reserva
   - Exibição dos dados do hóspede encontrado
   - Botões para realizar checkin/checkout
   - Campos para número do quarto e observações
   - Link para histórico

2. **Página de Histórico** (`/manual-checkin/history`)
   - Tabela com todas as operações
   - Filtros por data
   - Paginação
   - Status visual das operações

#### Características da Interface

- **Design Responsivo**: Funciona em desktop e mobile
- **Feedback Visual**: Estados de loading, sucesso e erro
- **Validações**: Campos obrigatórios e formatos
- **UX Intuitiva**: Fluxo claro e botões bem posicionados

## 🛠️ Como Usar

### 1. Configuração Inicial

```bash
# Backend
cd backend
npm install
npm run build

# Frontend
cd hotel-portal
npm install
npm run dev
```

### 2. Criar Dados de Teste

```bash
# No diretório backend
node scripts/test-manual-checkin.js
```

### 3. Acessar o Sistema

1. Acesse o hotel-portal: `http://localhost:3000`
2. Faça login com as credenciais criadas pelo script
3. Navegue para "Checkin Manual" no menu lateral

### 4. Fluxo de Uso

1. **Buscar Hóspede**
   - Escolha entre buscar por CPF ou número da reserva
   - Digite o valor no campo de busca
   - Clique em "Buscar"

2. **Realizar Checkin**
   - Se o hóspede estiver com status "RESERVADA"
   - Preencha o número do quarto (opcional)
   - Adicione observações (opcional)
   - Clique em "Confirmar Checkin"

3. **Realizar Checkout**
   - Se o hóspede estiver com status "CHECKIN"
   - Adicione observações (opcional)
   - Clique em "Confirmar Checkout"

4. **Ver Histórico**
   - Clique em "Ver Histórico" na página principal
   - Use os filtros de data se necessário
   - Navegue pelas páginas se houver muitos registros

## 📊 Estrutura do Banco de Dados

### Tabelas Utilizadas

- **Usuario**: Dados pessoais do hóspede
- **Hotel**: Informações do hotel
- **FNRH**: Ficha Nacional de Registro de Hóspedes
- **Hospedagem**: Reserva e status de checkin/checkout
- **HotelPortalUser**: Usuários do portal do hotel

### Campos Importantes

```sql
-- Hospedagem
statusHospedagem: 'reservada' | 'checkin' | 'checkout'
dataCheckinEfetivo: DateTime (quando checkin foi realizado)
dataCheckoutEfetivo: DateTime (quando checkout foi realizado)
quartoNumero: String (número do quarto atribuído)

-- Usuario
documentoNumero: String (CPF do hóspede)
nome: String (nome completo)
email: String (email de contato)
```

## 🔒 Segurança

### Autenticação
- Todas as rotas requerem autenticação JWT
- Token específico para usuários do portal do hotel
- Validação de permissões por hotel

### Validações
- CPF deve ser válido (formato e dígitos verificadores)
- Operações só podem ser feitas em hospedagens do próprio hotel
- Estados de hospedagem são validados antes das operações

### Auditoria
- Todas as operações são logadas
- Timestamps precisos de quando cada ação foi realizada
- Identificação do usuário que realizou a operação

## 🧪 Testes

### Script de Teste Automatizado

```bash
cd backend
node scripts/test-manual-checkin.js
```

Este script:
1. Cria um hotel de teste
2. Cria um usuário com CPF conhecido
3. Cria uma hospedagem
4. Testa todas as operações (busca, checkin, checkout)
5. Valida o histórico

### Dados de Teste Criados

- **Hotel**: Hotel Teste Checkin Manual
- **Usuário**: João Silva (CPF: 123.456.789-01)
- **Portal User**: admin@hotel.com (senha: 123456)

## 🚨 Tratamento de Erros

### Erros Comuns

1. **Hóspede não encontrado**
   - Verificar se o CPF está correto
   - Verificar se a reserva existe

2. **Operação não permitida**
   - Checkin só pode ser feito em reservas com status "reservada"
   - Checkout só pode ser feito após checkin

3. **Erro de autenticação**
   - Verificar se o token está válido
   - Verificar se o usuário tem permissões

### Logs de Debug

```bash
# Backend logs
npm run start:dev

# Verificar logs no console do navegador
F12 > Console
```

## 🔄 Próximos Passos

### Melhorias Sugeridas

1. **Notificações Push**
   - Enviar notificação quando checkin/checkout for realizado
   - Integração com sistema de SMS/email

2. **Relatórios Avançados**
   - Exportação para Excel/PDF
   - Gráficos de ocupação
   - Métricas de tempo médio de checkin

3. **Integração com PMS**
   - Sincronização automática com sistema do hotel
   - Atualização de status em tempo real

4. **Validação de Documentos**
   - Verificação automática de CPF
   - Validação de documentos de identidade

5. **Sistema de Logs Avançado**
   - Tabela específica para logs de operações manuais
   - Rastreamento completo de todas as ações

## 📞 Suporte

Para dúvidas ou problemas:
1. Verificar logs do backend
2. Testar com o script de teste
3. Verificar configuração do banco de dados
4. Validar permissões do usuário do portal 