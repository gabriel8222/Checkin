# Correção: Conexão do Totem com Backend

## 🔧 Problema Identificado

O totem estava tentando se conectar ao backend usando `localhost:5001`, mas quando roda no dispositivo Android via Expo Go, `localhost` refere-se ao próprio dispositivo, não à máquina onde o backend está rodando.

## ✅ Solução Implementada

### 1. **Ajuste nas URLs da API**

- **Arquivos modificados:**
  - `src/services/hotel.service.ts`
  - `src/services/api.ts`

- **Mudanças:**
  - Substituído `localhost` por variáveis de ambiente
  - Adicionado fallback para IP da máquina (`192.168.0.120:5001`)
  - Melhorado tratamento de erros com mensagens detalhadas

### 2. **Script de Configuração Automática**

Criado script `config-api-url.ps1` que:
- Detecta automaticamente o IP da máquina na rede local
- Prioriza IPs de rede local (192.168.x.x ou 10.x.x.x)
- Cria/atualiza arquivo `.env` com as variáveis necessárias

## 📋 Como Usar

### **Passo 1: Configurar URL da API**

```powershell
cd CheckInExpress/totem-microservices/totem-frontend
powershell -ExecutionPolicy Bypass -File config-api-url.ps1
```

Isso criará/atualizará o arquivo `.env` com:
```
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.120:5001
EXPO_PUBLIC_SESSION_SERVICE_URL=http://192.168.0.120:5001
```

### **Passo 2: Reiniciar Expo**

**IMPORTANTE:** O Expo precisa ser reiniciado para ler o `.env`!

1. Pressione **Ctrl+C** no terminal onde o Expo está rodando
2. Execute novamente:
   ```bash
   npx expo start --lan
   ```

### **Passo 3: Verificar Session Service**

Certifique-se de que o **Session Service** está rodando na porta **5001**:

```powershell
# Verificar se está rodando
netstat -ano | findstr :5001
```

Se não estiver rodando, inicie o Session Service:
```powershell
cd CheckInExpress/totem-microservices/session-service
npm run start:dev
```

### **Passo 4: Testar no Totem**

1. Reconecte o Expo Go no dispositivo
2. Tente carregar a lista de hotéis
3. Verifique os logs no terminal do Expo para ver as requisições

## 🔍 Troubleshooting

### **Erro: "Network Error" ou "Failed to fetch"**

1. **Verificar IP da máquina:**
   ```powershell
   ipconfig | Select-String "IPv4"
   ```
   Certifique-se de que o IP no `.env` corresponde ao IP da máquina na mesma rede do dispositivo.

2. **Verificar firewall:**
   - Windows pode estar bloqueando conexões na porta 5001
   - Adicione exceção no Firewall do Windows para Node.js

3. **Verificar Session Service:**
   - Certifique-se de que está rodando
   - Teste manualmente: `curl http://192.168.0.120:5001/api/v1/totem/hotels`

4. **Verificar rede:**
   - Dispositivo Android e PC devem estar na mesma rede Wi-Fi
   - Não use "Convidado" ou redes isoladas

### **Erro: "Cannot read property 'map' of undefined"**

Isso indica que a resposta da API não está no formato esperado. Verifique:
- Se o Session Service consegue acessar o Hotel Management Service
- Se o Hotel Management Service está retornando dados no formato correto

### **IP incorreto no .env**

Se o script detectar o IP errado, edite manualmente o `.env`:

```
EXPO_PUBLIC_API_BASE_URL=http://SEU_IP_AQUI:5001
EXPO_PUBLIC_SESSION_SERVICE_URL=http://SEU_IP_AQUI:5001
```

## 📝 Variáveis de Ambiente

O Expo carrega automaticamente variáveis que começam com `EXPO_PUBLIC_` do arquivo `.env`.

**Variáveis suportadas:**
- `EXPO_PUBLIC_API_BASE_URL` - URL base da API (Session Service)
- `EXPO_PUBLIC_SESSION_SERVICE_URL` - URL do Session Service

**Fallback:**
- Se as variáveis não estiverem definidas, usa `http://192.168.0.120:5001` como padrão

## ✅ Verificação

Após aplicar as correções, você deve ver nos logs:

```
LOG  [HotelService] Buscando hotéis do backend...
LOG  [HotelService] Resposta completa da API: {...}
LOG  [HotelService] Hotéis transformados: [...]
```

Se ainda houver erro, verifique os logs detalhados que agora incluem:
- URL completa da requisição
- Status HTTP da resposta
- Dados completos da resposta
- Mensagem de erro detalhada


