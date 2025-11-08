# Sistema de Configuração do Totem

## 📋 Visão Geral

O Sistema de Configuração do Totem foi desenvolvido para gerenciar o vínculo entre o totem e o hotel parceiro através de uma API Key específica. Este sistema permite que cada totem seja configurado para operar exclusivamente com um hotel, garantindo segurança e isolamento de dados.

## 🏗️ Arquitetura

### Componentes Principais

1. **Tipos e Interfaces** (`src/types/index.ts`)
   - `TotemConfig`: Configuração completa do totem
   - `HotelInfo`: Informações do hotel
   - `TotemConfigState`: Estado da configuração

2. **Serviço de Armazenamento** (`src/services/storage.service.ts`)
   - Gerencia persistência local usando AsyncStorage
   - Armazena configuração do totem
   - Gera e mantém ID único do totem

3. **Serviço de Configuração** (`src/services/config.service.ts`)
   - Configura o totem com um hotel
   - Valida API Keys
   - Gerencia ciclo de vida da configuração

4. **Serviço de Hotéis** (`src/services/hotel.service.ts`)
   - Busca lista de hotéis disponíveis
   - Comunica com Portal Web (quando disponível)
   - Valida API Keys com o backend

5. **Context Provider** (`src/contexts/TotemConfigContext.tsx`)
   - Gerencia estado global da configuração
   - Fornece hooks para acesso à configuração

6. **Integração com API** (`src/services/api.ts`)
   - Adiciona API Key nos headers de requisições
   - Adiciona Hotel ID para filtragem
   - Adiciona Totem ID para rastreamento

## 📦 Estrutura de Dados

### TotemConfig

```typescript
interface TotemConfig {
  totemId: string;        // ID único do totem (gerado localmente)
  hotelId: string;        // ID do hotel selecionado
  hotelName: string;      // Nome do hotel
  apiKey: string;         // API Key do hotel
  configuredAt: string;   // Data/hora da configuração
  isConfigured: boolean;  // Se o totem já foi configurado
}
```

### HotelInfo

```typescript
interface HotelInfo {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
}
```

## 🚀 Como Usar

### 1. Wrapar o App com o Provider

```typescript
// App.tsx
import { TotemConfigProvider } from './src/contexts';

export default function App() {
  return (
    <TotemConfigProvider>
      <View style={styles.container}>
        <StatusBar style="light" />
        <AppNavigator />
      </View>
    </TotemConfigProvider>
  );
}
```

### 2. Usar o Hook em Componentes

```typescript
import { useTotemConfig } from '../contexts';

function MyComponent() {
  const {
    config,
    isLoading,
    isConfigured,
    configureTotem,
    resetConfiguration,
  } = useTotemConfig();

  // Verificar se está configurado
  if (!isConfigured) {
    return <ConfigurationScreen />;
  }

  // Usar a configuração
  console.log('Hotel:', config?.hotelName);
  console.log('Totem ID:', config?.totemId);
}
```

### 3. Configurar o Totem

```typescript
const hotelInfo: HotelInfo = {
  id: 'HOTEL_001',
  name: 'Grand Plaza Hotel',
  address: 'Av. Paulista, 1000',
  phone: '(11) 3000-0001',
  email: 'contato@grandplaza.com.br',
};

const apiKey = 'CHKEXP_001_ABC123XYZ';

try {
  await configureTotem(hotelInfo, apiKey);
  console.log('Totem configurado com sucesso!');
} catch (error) {
  console.error('Erro ao configurar totem:', error);
}
```

### 4. Acessar Configuração Diretamente

```typescript
import { configService } from '../services';

// Obter configuração
const config = await configService.getConfiguration();

// Verificar se está configurado
const isConfigured = await configService.isConfigured();

// Obter API Key
const apiKey = await configService.getApiKey();

// Obter Hotel ID
const hotelId = await configService.getHotelId();

// Obter Totem ID
const totemId = await configService.getTotemId();
```

### 5. Gerenciar Armazenamento

```typescript
import { storageService } from '../services';

// Salvar configuração
await storageService.saveTotemConfig(config);

// Recuperar configuração
const config = await storageService.getTotemConfig();

// Limpar configuração
await storageService.clearTotemConfig();

// Verificar se está configurado
const isConfigured = await storageService.isTotemConfigured();

// Gerar/recuperar ID do totem
const totemId = await storageService.getOrGenerateTotemId();
```

### 6. Buscar Hotéis Disponíveis

```typescript
import { hotelService } from '../services';

// Buscar todos os hotéis
const hotels = await hotelService.getAvailableHotels();

// Buscar hotel específico
const hotel = await hotelService.getHotelById('HOTEL_001');

// Validar API Key
const result = await hotelService.validateApiKey(apiKey, hotelId);
if (result.valid) {
  console.log('API Key válida!');
}
```

## 🔒 Segurança

### Headers de Requisição

Todas as requisições ao backend incluem automaticamente:

- `X-API-Key`: API Key do hotel
- `X-Hotel-ID`: ID do hotel para filtragem
- `X-Totem-ID`: ID único do totem

```typescript
// Exemplo de requisição
GET /api/v1/totem/session/SESSION_123
Headers:
  X-API-Key: CHKEXP_001_ABC123XYZ
  X-Hotel-ID: HOTEL_001
  X-Totem-ID: TOTEM_20251018_123456_ABC123
```

### Isolamento de Dados

- Cada hotel possui sua própria API Key
- Requisições são filtradas por Hotel ID
- Backend valida API Key antes de processar requisição
- Totem só acessa dados do hotel configurado

## 📱 Fluxo de Configuração

### Primeira Inicialização

1. **App inicia** → Verifica se totem está configurado
2. **Não configurado** → Exibe tela de configuração
3. **Usuário seleciona hotel** → Lista vinda do Portal Web
4. **Usuário insere API Key** → Obtida do Portal Web
5. **Sistema valida** → API Key + Hotel ID
6. **Configuração salva** → AsyncStorage local
7. **Totem pronto** → Inicia operação normal

### Operação Normal

1. **App inicia** → Carrega configuração do storage
2. **Configurado** → Vai direto para tela principal
3. **Todas requisições** → Incluem API Key e Hotel ID
4. **Backend filtra dados** → Apenas do hotel específico

### Reset de Configuração

```typescript
// Resetar configuração (volta à tela de configuração)
await resetConfiguration();
```

## 🔄 Integração com Portal Web

### Endpoints Esperados (quando disponível)

```typescript
// Buscar hotéis cadastrados
GET /api/hotels
Response: HotelInfo[]

// Buscar hotel específico
GET /api/hotels/:hotelId
Response: HotelInfo

// Validar API Key
POST /api/validate-api-key
Body: { apiKey: string, hotelId: string }
Response: { valid: boolean, message?: string }

// Buscar API Key do hotel
GET /api/hotels/:hotelId/api-key
Response: { apiKey: string }
```

### Dados Mockados

Atualmente, o sistema usa dados mockados para desenvolvimento. Quando o Portal Web estiver pronto:

1. Atualizar `PORTAL_API_URL` em `hotel.service.ts`
2. Remover métodos `getMockHotels()` e `getMockApiKeyForHotel()`
3. Descomentar as chamadas reais à API

## 🧪 Testando o Sistema

### Teste Manual

```typescript
import { configService, hotelService, storageService } from './src/services';

// 1. Buscar hotéis disponíveis
const hotels = await hotelService.getAvailableHotels();
console.log('Hotéis:', hotels);

// 2. Selecionar um hotel
const selectedHotel = hotels[0];

// 3. Obter API Key (mockada)
const apiKey = await hotelService.getHotelApiKey(selectedHotel.id);
console.log('API Key:', apiKey);

// 4. Configurar totem
await configService.configureTotem(selectedHotel, apiKey);

// 5. Verificar configuração
const config = await configService.getConfiguration();
console.log('Configuração:', config);

// 6. Verificar storage
const storageInfo = await storageService.getStorageInfo();
console.log('Storage:', storageInfo);
```

## 📝 Próximos Passos

1. ✅ **Estrutura Base Implementada**
   - Tipos e interfaces
   - Serviços de armazenamento e configuração
   - Context Provider
   - Integração com API

2. ⏳ **Pendente - Interface de Usuário**
   - Tela de seleção de hotel
   - Tela de input de API Key
   - Tela de confirmação de configuração
   - Navegação condicional (configurado/não configurado)

3. ⏳ **Pendente - Integração com Portal Web**
   - Conectar com API real do Portal Web
   - Remover dados mockados
   - Implementar validação real de API Key

4. ⏳ **Pendente - Backend**
   - Middleware de validação de API Key
   - Filtragem por Hotel ID
   - Rastreamento por Totem ID

## 🎯 Benefícios

- ✅ **Segurança**: API Key específica por hotel
- ✅ **Isolamento**: Dados filtrados por hotel
- ✅ **Rastreabilidade**: Totem ID único para auditoria
- ✅ **Performance**: Consultas filtradas reduzem carga
- ✅ **Escalabilidade**: Suporta múltiplos totens por hotel
- ✅ **Flexibilidade**: Fácil reconfiguração e reset

## 📚 Referências

- AsyncStorage: https://react-native-async-storage.github.io/async-storage/
- React Context: https://react.dev/reference/react/useContext
- Axios Interceptors: https://axios-http.com/docs/interceptors

