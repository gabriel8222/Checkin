'use client';

import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useState, useEffect } from 'react';
import ChatList, { ChatConversation } from '@/components/chat/ChatList';
import ChatMessages, { ChatMessage } from '@/components/chat/ChatMessages';
import { useToast } from '@/store/notifications';

export default function CommunicationPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data - substituir por chamada à API real
  useEffect(() => {
    if (!user) return;
    
    setLoading(true);
    
    // Simular carregamento de conversas
    setTimeout(() => {
      const mockConversations: ChatConversation[] = [
        {
          id: '1',
          guestName: 'João Silva',
          guestEmail: 'joao@email.com',
          roomNumber: '305',
          lastMessage: 'O ar condicionado não está funcionando',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 15), // 15 minutos atrás
          unreadCount: 2,
          status: 'open',
          priority: 'high',
        },
        {
          id: '2',
          guestName: 'Maria Santos',
          guestEmail: 'maria@email.com',
          roomNumber: '205',
          lastMessage: 'Obrigada pela ajuda!',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 horas atrás
          unreadCount: 0,
          status: 'resolved',
          priority: 'low',
        },
        {
          id: '3',
          guestName: 'Pedro Costa',
          guestEmail: 'pedro@email.com',
          roomNumber: '412',
          lastMessage: 'Preciso de toalhas extras',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutos atrás
          unreadCount: 1,
          status: 'pending',
          priority: 'medium',
        },
        {
          id: '4',
          guestName: 'Ana Oliveira',
          guestEmail: 'ana@email.com',
          roomNumber: '108',
          lastMessage: 'Qual o horário do café da manhã?',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 60), // 1 hora atrás
          unreadCount: 0,
          status: 'resolved',
          priority: 'low',
        },
        {
          id: '5',
          guestName: 'Carlos Ferreira',
          guestEmail: 'carlos@email.com',
          roomNumber: '520',
          lastMessage: 'Há um problema com o chuveiro',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 45), // 45 minutos atrás
          unreadCount: 3,
          status: 'open',
          priority: 'high',
        },
      ];

      setConversations(mockConversations);
      setLoading(false);
    }, 500);
  }, [user]);

  const handleSelectConversation = (conversation: ChatConversation) => {
    setSelectedConversation(conversation);
    
    // Mock messages para a conversa selecionada
    const mockMessages: ChatMessage[] = [
      {
        id: '1',
        content: conversation.lastMessage,
        sender: 'guest',
        senderName: conversation.guestName,
        createdAt: new Date(conversation.lastMessageAt.getTime() - 1000 * 60 * 10),
        read: true,
        status: 'read',
      },
      {
        id: '2',
        content: 'Olá! Entendemos sua solicitação. Nossa equipe de manutenção já foi notificada e deve chegar em breve.',
        sender: 'staff',
        senderName: user?.nome || 'Equipe do Hotel',
        createdAt: new Date(conversation.lastMessageAt.getTime() - 1000 * 60 * 5),
        read: true,
        status: 'read',
      },
    ];

    if (conversation.status === 'open' || conversation.status === 'pending') {
      mockMessages.push({
        id: '3',
        content: 'Obrigado pela resposta rápida!',
        sender: 'guest',
        senderName: conversation.guestName,
        createdAt: conversation.lastMessageAt,
        read: false,
        status: 'delivered',
      });
    }

    setMessages(mockMessages);

    // Marcar mensagens como lidas
    if (conversation.unreadCount > 0) {
      setConversations(prev =>
        prev.map(conv =>
          conv.id === conversation.id
            ? { ...conv, unreadCount: 0 }
            : conv
        )
      );
    }
  };

  const handleSendMessage = (content: string) => {
    if (!selectedConversation) return;

    const newMessage: ChatMessage = {
      id: `${Date.now()}`,
      content,
      sender: 'staff',
      senderName: user?.nome || 'Equipe do Hotel',
      createdAt: new Date(),
      read: false,
      status: 'sending',
    };

    setMessages(prev => [...prev, newMessage]);

    // Simular envio da mensagem
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id
            ? { ...msg, status: 'sent' }
            : msg
        )
      );

      // Atualizar última mensagem na lista
      setConversations(prev =>
        prev.map(conv =>
          conv.id === selectedConversation.id
            ? { ...conv, lastMessage: content, lastMessageAt: new Date() }
            : conv
        )
      );

      toast.success('Mensagem enviada!', 'Sua mensagem foi enviada ao hóspede.');
    }, 1000);

    // Simular entrega
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id
            ? { ...msg, status: 'delivered' }
            : msg
        )
      );
    }, 2000);
  };

  const handleResolveChat = () => {
    if (!selectedConversation) return;

    setConversations(prev =>
      prev.map(conv =>
        conv.id === selectedConversation.id
          ? { ...conv, status: 'resolved' }
          : conv
      )
    );

    setSelectedConversation(prev =>
      prev ? { ...prev, status: 'resolved' } : null
    );

    toast.success('Conversa resolvida!', 'A conversa foi marcada como resolvida.');
  };

  const handleCloseChat = () => {
    if (!selectedConversation) return;

    if (confirm('Deseja realmente fechar esta conversa?')) {
      setConversations(prev =>
        prev.filter(conv => conv.id !== selectedConversation.id)
      );
      setSelectedConversation(null);
      setMessages([]);

      toast.info('Conversa fechada', 'A conversa foi fechada e removida da lista.');
    }
  };

  const handleSearch = (query: string) => {
    console.log('Searching for:', query);
    // TODO: Implementar busca na API
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Carregando conversas...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Central de Comunicação
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Converse com os hóspedes em tempo real
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total de Conversas</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {conversations.length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Abertas</p>
          <p className="text-2xl font-bold text-green-600">
            {conversations.filter(c => c.status === 'open').length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pendentes</p>
          <p className="text-2xl font-bold text-yellow-600">
            {conversations.filter(c => c.status === 'pending').length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Não Lidas</p>
          <p className="text-2xl font-bold text-blue-600">
            {conversations.reduce((sum, c) => sum + c.unreadCount, 0)}
          </p>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden" style={{ height: 'calc(100vh - 240px)' }}>
        <div className="flex h-full">
          {/* Chat List (Sidebar) */}
          <div className="w-80 flex-shrink-0">
            <ChatList
              conversations={conversations}
              selectedId={selectedConversation?.id}
              onSelect={handleSelectConversation}
              onSearch={handleSearch}
            />
          </div>

          {/* Chat Messages (Main) */}
          <ChatMessages
            conversation={selectedConversation}
            messages={messages}
            onSendMessage={handleSendMessage}
            onCloseChat={handleCloseChat}
            onResolveChat={handleResolveChat}
            currentUserName={user?.nome || 'Você'}
          />
        </div>
      </div>

    </Layout>
  );
}
