# Sistema de Chat - Central de Comunicação

## 📱 Visão Geral

Sistema completo de chat em tempo real para comunicação entre hóspedes e equipe do hotel através do aplicativo mobile.

## 🎨 Características

### Interface Moderna
- **Design Responsivo**: Adaptável para desktop e mobile
- **Dark Mode**: Suporte completo para tema escuro
- **UI/UX Profissional**: Interface tipo WhatsApp/Telegram
- **Animações Fluidas**: Transições suaves e feedback visual

### Funcionalidades

#### 1. Lista de Conversas (ChatList)
- ✅ Busca em tempo real
- ✅ Filtros por status (Abertas, Pendentes, Resolvidas)
- ✅ Indicador de mensagens não lidas
- ✅ Prioridade visual (Alta, Média, Baixa)
- ✅ Timestamp inteligente (minutos, horas, dias)
- ✅ Preview da última mensagem

#### 2. Área de Mensagens (ChatMessages)
- ✅ Scroll automático para novas mensagens
- ✅ Agrupamento por data
- ✅ Status de mensagens (Enviando, Enviada, Entregue, Lida)
- ✅ Avatares personalizados
- ✅ Suporte para múltiplas linhas (Shift + Enter)
- ✅ Anexos (preparado para implementação futura)

#### 3. Gerenciamento
- ✅ Marcar conversa como resolvida
- ✅ Fechar conversa
- ✅ Notificações toast para todas as ações
- ✅ Tratamento de erros completo

## 📁 Estrutura de Arquivos

```
frontend/src/
├── app/
│   └── communication/
│       └── page.tsx              # Página principal do chat
├── components/
│   └── chat/
│       ├── ChatList.tsx          # Lista de conversas
│       └── ChatMessages.tsx      # Área de mensagens
├── hooks/
│   └── useChat.ts                # Hook customizado para chat
└── services/
    └── communicationService.ts   # Serviço de API
```

## 🔧 Como Usar

### No Código

```typescript
import { useChat } from '@/hooks/useChat';

function MeuComponente() {
  const {
    conversations,      // Lista de conversas
    messages,          // Mensagens da conversa selecionada
    selectedConversation, // Conversa atual
    loading,           // Estado de carregamento
    selectConversation,   // Selecionar conversa
    sendMessage,       // Enviar mensagem
    resolveConversation,  // Resolver conversa
    closeConversation,    // Fechar conversa
    searchConversations,  // Buscar conversas
  } = useChat();

  // Exemplo de envio de mensagem
  const handleSend = (content: string) => {
    sendMessage(content, 'Nome do Usuário');
  };
}
```

### Tipos TypeScript

```typescript
// Conversa
interface ChatConversation {
  id: string;
  guestName: string;
  guestEmail: string;
  roomNumber?: string;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: number;
  status: 'open' | 'resolved' | 'pending';
  priority: 'low' | 'medium' | 'high';
}

// Mensagem
interface ChatMessage {
  id: string;
  content: string;
  sender: 'guest' | 'staff';
  senderName: string;
  createdAt: Date;
  read?: boolean;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}
```

## 🌐 Integração com API

### Endpoints Esperados

```typescript
// Listar conversas/tickets
GET /api/v1/communication/tickets
Query Params: status, priority, search, page, limit

// Obter ticket específico
GET /api/v1/communication/tickets/:id

// Criar novo ticket
POST /api/v1/communication/tickets
Body: { title, description, priority, guestName, guestEmail, roomNumber }

// Atualizar status
PATCH /api/v1/communication/tickets/:id/status
Body: { status: 'open' | 'in_progress' | 'resolved' | 'closed' }

// Fechar ticket
DELETE /api/v1/communication/tickets/:id

// Enviar mensagem
POST /api/v1/communication/tickets/:id/messages
Body: { content, sender, senderName }

// Marcar como lida
PATCH /api/v1/communication/tickets/:id/messages/read

// Contador de não lidas
GET /api/v1/communication/tickets/unread/count
```

## 🚀 Próximas Melhorias

### WebSocket (Em Desenvolvimento)
- [ ] Conexão WebSocket para mensagens em tempo real
- [ ] Notificação de "usuário está digitando..."
- [ ] Sincronização automática entre dispositivos
- [ ] Reconexão automática

### Recursos Adicionais
- [ ] Upload de imagens e arquivos
- [ ] Emojis e GIFs
- [ ] Mensagens de voz
- [ ] Respostas rápidas (templates)
- [ ] Transferência de conversas entre atendentes
- [ ] Métricas e analytics

## 🎯 Fluxo de Uso

1. **Hóspede abre o app** → Acessa seção de Contato
2. **Cria nova conversa** → Descreve problema/solicitação
3. **Equipe recebe** → Visualiza na Central de Comunicação
4. **Conversação** → Troca de mensagens em tempo real
5. **Resolução** → Equipe marca como resolvida
6. **Feedback** → Hóspede confirma resolução

## 📊 Estatísticas

A página exibe 4 cards com métricas:
- **Total de Conversas**: Todas as conversas ativas
- **Abertas**: Conversas aguardando resposta
- **Pendentes**: Conversas em andamento
- **Não Lidas**: Total de mensagens não lidas

## 🎨 Customização

### Cores e Temas

As cores são baseadas no sistema de design do Tailwind:
- **Primary**: Azul (personalizável)
- **Success**: Verde
- **Warning**: Amarelo
- **Error**: Vermelho

### Prioridades

- **Alta**: Badge vermelho
- **Média**: Badge amarelo
- **Baixa**: Badge verde

### Status

- **Aberta**: Verde (aguardando resposta)
- **Pendente**: Amarelo (em andamento)
- **Resolvida**: Cinza (finalizada)

## 🐛 Tratamento de Erros

Todos os erros são tratados e exibidos via notificações toast:
- Erro ao carregar conversas
- Erro ao enviar mensagem
- Erro ao marcar como resolvida
- Erro de conexão com API

## 📱 Responsividade

- **Desktop**: Layout de 2 colunas (lista + mensagens)
- **Tablet**: Adaptável, pode esconder lista ao selecionar conversa
- **Mobile**: Uma coluna por vez (lista OU mensagens)

## 🔒 Segurança

- Autenticação JWT obrigatória
- Validação de permissões no backend
- Sanitização de mensagens
- Rate limiting para prevenção de spam
- Logs de auditoria

## 📝 Notas Técnicas

- **Mock Data**: Atualmente usa dados mock para demonstração
- **API Integration**: Pronto para integração com backend real
- **WebSocket Ready**: Estrutura preparada para WebSocket
- **Escalável**: Suporta milhares de conversas

---

**Desenvolvido com ❤️ para CheckIn Express Hotel Portal**








## 📱 Visão Geral

Sistema completo de chat em tempo real para comunicação entre hóspedes e equipe do hotel através do aplicativo mobile.

## 🎨 Características

### Interface Moderna
- **Design Responsivo**: Adaptável para desktop e mobile
- **Dark Mode**: Suporte completo para tema escuro
- **UI/UX Profissional**: Interface tipo WhatsApp/Telegram
- **Animações Fluidas**: Transições suaves e feedback visual

### Funcionalidades

#### 1. Lista de Conversas (ChatList)
- ✅ Busca em tempo real
- ✅ Filtros por status (Abertas, Pendentes, Resolvidas)
- ✅ Indicador de mensagens não lidas
- ✅ Prioridade visual (Alta, Média, Baixa)
- ✅ Timestamp inteligente (minutos, horas, dias)
- ✅ Preview da última mensagem

#### 2. Área de Mensagens (ChatMessages)
- ✅ Scroll automático para novas mensagens
- ✅ Agrupamento por data
- ✅ Status de mensagens (Enviando, Enviada, Entregue, Lida)
- ✅ Avatares personalizados
- ✅ Suporte para múltiplas linhas (Shift + Enter)
- ✅ Anexos (preparado para implementação futura)

#### 3. Gerenciamento
- ✅ Marcar conversa como resolvida
- ✅ Fechar conversa
- ✅ Notificações toast para todas as ações
- ✅ Tratamento de erros completo

## 📁 Estrutura de Arquivos

```
frontend/src/
├── app/
│   └── communication/
│       └── page.tsx              # Página principal do chat
├── components/
│   └── chat/
│       ├── ChatList.tsx          # Lista de conversas
│       └── ChatMessages.tsx      # Área de mensagens
├── hooks/
│   └── useChat.ts                # Hook customizado para chat
└── services/
    └── communicationService.ts   # Serviço de API
```

## 🔧 Como Usar

### No Código

```typescript
import { useChat } from '@/hooks/useChat';

function MeuComponente() {
  const {
    conversations,      // Lista de conversas
    messages,          // Mensagens da conversa selecionada
    selectedConversation, // Conversa atual
    loading,           // Estado de carregamento
    selectConversation,   // Selecionar conversa
    sendMessage,       // Enviar mensagem
    resolveConversation,  // Resolver conversa
    closeConversation,    // Fechar conversa
    searchConversations,  // Buscar conversas
  } = useChat();

  // Exemplo de envio de mensagem
  const handleSend = (content: string) => {
    sendMessage(content, 'Nome do Usuário');
  };
}
```

### Tipos TypeScript

```typescript
// Conversa
interface ChatConversation {
  id: string;
  guestName: string;
  guestEmail: string;
  roomNumber?: string;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: number;
  status: 'open' | 'resolved' | 'pending';
  priority: 'low' | 'medium' | 'high';
}

// Mensagem
interface ChatMessage {
  id: string;
  content: string;
  sender: 'guest' | 'staff';
  senderName: string;
  createdAt: Date;
  read?: boolean;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}
```

## 🌐 Integração com API

### Endpoints Esperados

```typescript
// Listar conversas/tickets
GET /api/v1/communication/tickets
Query Params: status, priority, search, page, limit

// Obter ticket específico
GET /api/v1/communication/tickets/:id

// Criar novo ticket
POST /api/v1/communication/tickets
Body: { title, description, priority, guestName, guestEmail, roomNumber }

// Atualizar status
PATCH /api/v1/communication/tickets/:id/status
Body: { status: 'open' | 'in_progress' | 'resolved' | 'closed' }

// Fechar ticket
DELETE /api/v1/communication/tickets/:id

// Enviar mensagem
POST /api/v1/communication/tickets/:id/messages
Body: { content, sender, senderName }

// Marcar como lida
PATCH /api/v1/communication/tickets/:id/messages/read

// Contador de não lidas
GET /api/v1/communication/tickets/unread/count
```

## 🚀 Próximas Melhorias

### WebSocket (Em Desenvolvimento)
- [ ] Conexão WebSocket para mensagens em tempo real
- [ ] Notificação de "usuário está digitando..."
- [ ] Sincronização automática entre dispositivos
- [ ] Reconexão automática

### Recursos Adicionais
- [ ] Upload de imagens e arquivos
- [ ] Emojis e GIFs
- [ ] Mensagens de voz
- [ ] Respostas rápidas (templates)
- [ ] Transferência de conversas entre atendentes
- [ ] Métricas e analytics

## 🎯 Fluxo de Uso

1. **Hóspede abre o app** → Acessa seção de Contato
2. **Cria nova conversa** → Descreve problema/solicitação
3. **Equipe recebe** → Visualiza na Central de Comunicação
4. **Conversação** → Troca de mensagens em tempo real
5. **Resolução** → Equipe marca como resolvida
6. **Feedback** → Hóspede confirma resolução

## 📊 Estatísticas

A página exibe 4 cards com métricas:
- **Total de Conversas**: Todas as conversas ativas
- **Abertas**: Conversas aguardando resposta
- **Pendentes**: Conversas em andamento
- **Não Lidas**: Total de mensagens não lidas

## 🎨 Customização

### Cores e Temas

As cores são baseadas no sistema de design do Tailwind:
- **Primary**: Azul (personalizável)
- **Success**: Verde
- **Warning**: Amarelo
- **Error**: Vermelho

### Prioridades

- **Alta**: Badge vermelho
- **Média**: Badge amarelo
- **Baixa**: Badge verde

### Status

- **Aberta**: Verde (aguardando resposta)
- **Pendente**: Amarelo (em andamento)
- **Resolvida**: Cinza (finalizada)

## 🐛 Tratamento de Erros

Todos os erros são tratados e exibidos via notificações toast:
- Erro ao carregar conversas
- Erro ao enviar mensagem
- Erro ao marcar como resolvida
- Erro de conexão com API

## 📱 Responsividade

- **Desktop**: Layout de 2 colunas (lista + mensagens)
- **Tablet**: Adaptável, pode esconder lista ao selecionar conversa
- **Mobile**: Uma coluna por vez (lista OU mensagens)

## 🔒 Segurança

- Autenticação JWT obrigatória
- Validação de permissões no backend
- Sanitização de mensagens
- Rate limiting para prevenção de spam
- Logs de auditoria

## 📝 Notas Técnicas

- **Mock Data**: Atualmente usa dados mock para demonstração
- **API Integration**: Pronto para integração com backend real
- **WebSocket Ready**: Estrutura preparada para WebSocket
- **Escalável**: Suporta milhares de conversas

---

**Desenvolvido com ❤️ para CheckIn Express Hotel Portal**













