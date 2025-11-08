# API de Sincronização de Consumos

## Visão Geral

Esta API permite sincronizar consumos entre o portal web e o aplicativo móvel de check-in. Os endpoints são projetados para receber dados de consumo e registrá-los no sistema, garantindo que as informações sejam compartilhadas entre as diferentes plataformas.

## Base URL

```
http://localhost:3000/api/v1/sync
```

## Autenticação

Todos os endpoints requerem autenticação JWT. Inclua o token no header:

```
Authorization: Bearer <seu-jwt-token>
```

## Endpoints

### 1. Sincronizar Consumo Individual

**POST** `/sync/consumption`

Registra um único consumo no sistema.

#### Parâmetros

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| `guestId` | string (UUID) | ✅ | ID do hóspede | `123e4567-e89b-12d3-a456-426614174000` |
| `itemName` | string | ✅ | Nome do item consumido | `Coca-Cola 350ml` |
| `quantity` | number | ✅ | Quantidade (min: 1) | `2` |
| `unitPrice` | number | ✅ | Preço unitário (min: 0) | `4.50` |
| `totalPrice` | number | ✅ | Preço total (min: 0) | `9.00` |
| `categoryId` | string (UUID) | ❌ | ID da categoria | `123e4567-e89b-12d3-a456-426614174001` |
| `description` | string | ❌ | Descrição adicional | `Refrigerante gelado do minibar` |
| `status` | enum | ❌ | Status do consumo | `pending`, `confirmed`, `cancelled` |
| `bookingId` | string (UUID) | ❌ | ID da reserva | `123e4567-e89b-12d3-a456-426614174002` |
| `roomNumber` | string | ❌ | Número do quarto | `101` |
| `consumedAt` | string (ISO 8601) | ❌ | Data/hora do consumo | `2025-01-15T14:30:00Z` |
| `registeredBy` | string (UUID) | ❌ | ID do funcionário | `123e4567-e89b-12d3-a456-426614174003` |
| `notes` | string | ❌ | Observações | `Consumo registrado via app` |
| `metadata` | object | ❌ | Metadados adicionais | `{ "source": "mobile_app" }` |

#### Exemplo de Requisição

```json
{
  "guestId": "123e4567-e89b-12d3-a456-426614174000",
  "itemName": "Coca-Cola 350ml",
  "quantity": 2,
  "unitPrice": 4.50,
  "totalPrice": 9.00,
  "categoryId": "123e4567-e89b-12d3-a456-426614174001",
  "description": "Refrigerante gelado do minibar",
  "status": "pending",
  "bookingId": "123e4567-e89b-12d3-a456-426614174002",
  "roomNumber": "101",
  "consumedAt": "2025-01-15T14:30:00Z",
  "registeredBy": "123e4567-e89b-12d3-a456-426614174003",
  "notes": "Consumo registrado via aplicativo móvel",
  "metadata": {
    "source": "mobile_app",
    "version": "1.0.0",
    "deviceId": "device-123"
  }
}
```

#### Exemplo de Resposta (Sucesso)

```json
{
  "success": true,
  "message": "Consumo sincronizado com sucesso",
  "data": {
    "id": "uuid-do-consumo-criado",
    "guestId": "123e4567-e89b-12d3-a456-426614174000",
    "itemName": "Coca-Cola 350ml",
    "quantity": 2,
    "unitPrice": 4.50,
    "totalPrice": 9.00,
    "status": "pending",
    "syncedAt": "2025-01-15T14:30:00Z",
    "createdAt": "2025-01-15T14:30:00Z",
    "guest": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "João Silva",
      "email": "joao.silva@email.com"
    },
    "category": {
      "id": "123e4567-e89b-12d3-a456-426614174001",
      "name": "Bebidas"
    }
  }
}
```

#### Exemplo de Resposta (Erro)

```json
{
  "success": false,
  "message": "Erro ao sincronizar consumo",
  "error": "Hóspede com ID 123e4567-e89b-12d3-a456-426614174000 não encontrado"
}
```

### 2. Sincronizar Múltiplos Consumos

**POST** `/sync/consumption/batch`

Registra vários consumos de uma vez.

#### Parâmetros

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `consumptions` | array | ✅ | Array de objetos de consumo |

#### Exemplo de Requisição

```json
{
  "consumptions": [
    {
      "guestId": "123e4567-e89b-12d3-a456-426614174000",
      "itemName": "Coca-Cola 350ml",
      "quantity": 2,
      "unitPrice": 4.50,
      "totalPrice": 9.00,
      "status": "pending"
    },
    {
      "guestId": "123e4567-e89b-12d3-a456-426614174000",
      "itemName": "Hambúrguer Artesanal",
      "quantity": 1,
      "unitPrice": 25.00,
      "totalPrice": 25.00,
      "status": "pending"
    }
  ]
}
```

#### Exemplo de Resposta

```json
{
  "success": true,
  "message": "2 consumos sincronizados com sucesso",
  "data": {
    "synced": 2,
    "failed": 0,
    "total": 2,
    "results": [
      {
        "id": "uuid-consumo-1",
        "status": "success"
      },
      {
        "id": "uuid-consumo-2",
        "status": "success"
      }
    ]
  }
}
```

## Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| `200` | Sucesso |
| `201` | Criado com sucesso |
| `400` | Dados inválidos |
| `401` | Não autorizado |
| `404` | Recurso não encontrado |
| `500` | Erro interno do servidor |

## Validações

### Campos Obrigatórios
- `guestId`: Deve ser um UUID válido e o hóspede deve existir no sistema
- `itemName`: Não pode estar vazio
- `quantity`: Deve ser um número inteiro maior que 0
- `unitPrice`: Deve ser um número maior ou igual a 0
- `totalPrice`: Deve ser um número maior ou igual a 0

### Campos Opcionais
- `categoryId`: Se fornecido, deve ser um UUID válido e a categoria deve existir
- `status`: Se não fornecido, assume valor padrão `pending`
- `consumedAt`: Se não fornecido, usa a data/hora atual
- `metadata`: Aceita qualquer objeto JSON

## Exemplos de Uso

### cURL

```bash
# Sincronizar consumo individual
curl -X POST http://localhost:3000/api/v1/sync/consumption \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <seu-token>" \
  -d '{
    "guestId": "123e4567-e89b-12d3-a456-426614174000",
    "itemName": "Coca-Cola 350ml",
    "quantity": 2,
    "unitPrice": 4.50,
    "totalPrice": 9.00,
    "status": "pending"
  }'
```

### JavaScript/Node.js

```javascript
const axios = require('axios');

const syncConsumption = async (consumptionData) => {
  try {
    const response = await axios.post(
      'http://localhost:3000/api/v1/sync/consumption',
      consumptionData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('Consumo sincronizado:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro ao sincronizar:', error.response.data);
    throw error;
  }
};

// Exemplo de uso
const consumptionData = {
  guestId: "123e4567-e89b-12d3-a456-426614174000",
  itemName: "Coca-Cola 350ml",
  quantity: 2,
  unitPrice: 4.50,
  totalPrice: 9.00,
  status: "pending"
};

syncConsumption(consumptionData);
```

### Python

```python
import requests
import json

def sync_consumption(consumption_data, token):
    url = "http://localhost:3000/api/v1/sync/consumption"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}"
    }
    
    try:
        response = requests.post(url, json=consumption_data, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Erro ao sincronizar: {e}")
        raise

# Exemplo de uso
consumption_data = {
    "guestId": "123e4567-e89b-12d3-a456-426614174000",
    "itemName": "Coca-Cola 350ml",
    "quantity": 2,
    "unitPrice": 4.50,
    "totalPrice": 9.00,
    "status": "pending"
}

result = sync_consumption(consumption_data, "seu-token-aqui")
print(result)
```

## Tratamento de Erros

### Erros Comuns

1. **Hóspede não encontrado**
   ```json
   {
     "success": false,
     "message": "Erro ao sincronizar consumo",
     "error": "Hóspede com ID xxx não encontrado"
   }
   ```

2. **Categoria não encontrada**
   ```json
   {
     "success": false,
     "message": "Erro ao sincronizar consumo",
     "error": "Categoria com ID xxx não encontrada"
   }
   ```

3. **Dados inválidos**
   ```json
   {
     "success": false,
     "message": "Dados inválidos",
     "errors": ["guestId é obrigatório", "quantity deve ser maior que 0"]
   }
   ```

4. **Token inválido**
   ```json
   {
     "statusCode": 401,
     "message": "Unauthorized"
   }
   ```

## Rate Limiting

- **Limite**: 100 requisições por minuto por IP
- **Headers de resposta**:
  - `X-RateLimit-Limit`: Limite máximo
  - `X-RateLimit-Remaining`: Requisições restantes
  - `X-RateLimit-Reset`: Timestamp de reset

## Monitoramento

Todos os endpoints são monitorados e logs são gerados para:
- Requisições recebidas
- Tempo de processamento
- Erros ocorridos
- Status de sincronização

## Suporte

Para dúvidas ou problemas com a API, entre em contato com a equipe de desenvolvimento.


