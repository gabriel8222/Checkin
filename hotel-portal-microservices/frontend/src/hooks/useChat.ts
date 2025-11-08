import { useState, useEffect, useCallback } from 'react';
import { communicationService, Ticket, TicketMessage } from '@/services/communicationService';
import { useToast } from '@/store/notifications';
import { ChatConversation, ChatMessage } from '@/components/chat/ChatMessages';

export function useChat() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Converter Ticket para ChatConversation
  const ticketToConversation = (ticket: Ticket): ChatConversation => ({
    id: ticket.id,
    guestName: ticket.guestName,
    guestEmail: ticket.guestEmail,
    roomNumber: ticket.roomNumber,
    lastMessage: ticket.messages[ticket.messages.length - 1]?.content || ticket.description,
    lastMessageAt: new Date(ticket.messages[ticket.messages.length - 1]?.createdAt || ticket.updatedAt),
    unreadCount: ticket.messages.filter(m => !m.read && m.sender === 'guest').length,
    status: ticket.status === 'resolved' ? 'resolved' : ticket.status === 'in_progress' ? 'pending' : 'open',
    priority: ticket.priority,
  });

  // Converter TicketMessage para ChatMessage
  const ticketMessageToChatMessage = (message: TicketMessage): ChatMessage => ({
    id: message.id,
    content: message.content,
    sender: message.sender,
    senderName: message.senderName,
    createdAt: new Date(message.createdAt),
    read: message.read,
    status: message.read ? 'read' : 'delivered',
  });

  // Carregar conversas
  const loadConversations = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data } = await communicationService.getTickets(filters);
      const chatConversations = data.map(ticketToConversation);
      
      setConversations(chatConversations);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar conversas';
      setError(errorMessage);
      toast.error('Erro ao carregar conversas', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Selecionar conversa
  const selectConversation = useCallback(async (conversation: ChatConversation) => {
    try {
      setSelectedConversation(conversation);
      
      // Carregar mensagens da conversa
      const ticket = await communicationService.getTicket(conversation.id);
      const chatMessages = ticket.messages.map(ticketMessageToChatMessage);
      
      setMessages(chatMessages);

      // Marcar mensagens como lidas
      if (conversation.unreadCount > 0) {
        await communicationService.markMessagesAsRead(conversation.id);
        
        // Atualizar contador de não lidas
        setConversations(prev =>
          prev.map(conv =>
            conv.id === conversation.id
              ? { ...conv, unreadCount: 0 }
              : conv
          )
        );
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar mensagens';
      toast.error('Erro ao carregar mensagens', errorMessage);
    }
  }, [toast]);

  // Enviar mensagem
  const sendMessage = useCallback(async (content: string, senderName: string) => {
    if (!selectedConversation) return;

    const tempId = `temp-${Date.now()}`;
    const tempMessage: ChatMessage = {
      id: tempId,
      content,
      sender: 'staff',
      senderName,
      createdAt: new Date(),
      read: false,
      status: 'sending',
    };

    // Adicionar mensagem temporária
    setMessages(prev => [...prev, tempMessage]);

    try {
      // Enviar mensagem para a API
      const message = await communicationService.sendMessage(selectedConversation.id, {
        content,
        sender: 'staff',
        senderName,
      });

      // Substituir mensagem temporária pela real
      setMessages(prev =>
        prev.map(msg =>
          msg.id === tempId
            ? ticketMessageToChatMessage(message)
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
    } catch (err: any) {
      // Remover mensagem temporária em caso de erro
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
      
      const errorMessage = err.response?.data?.message || 'Erro ao enviar mensagem';
      toast.error('Erro ao enviar mensagem', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Resolver conversa
  const resolveConversation = useCallback(async () => {
    if (!selectedConversation) return;

    try {
      await communicationService.updateTicketStatus(selectedConversation.id, 'resolved');
      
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao resolver conversa';
      toast.error('Erro ao resolver conversa', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Fechar conversa
  const closeConversation = useCallback(async () => {
    if (!selectedConversation) return;

    try {
      await communicationService.closeTicket(selectedConversation.id);
      
      setConversations(prev =>
        prev.filter(conv => conv.id !== selectedConversation.id)
      );
      
      setSelectedConversation(null);
      setMessages([]);

      toast.info('Conversa fechada', 'A conversa foi fechada e removida da lista.');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao fechar conversa';
      toast.error('Erro ao fechar conversa', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Buscar conversas
  const searchConversations = useCallback((query: string) => {
    loadConversations({ search: query });
  }, [loadConversations]);

  // Carregar conversas ao montar
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  return {
    conversations,
    messages,
    selectedConversation,
    loading,
    error,
    selectConversation,
    sendMessage,
    resolveConversation,
    closeConversation,
    searchConversations,
    refreshConversations: loadConversations,
  };
}







import { communicationService, Ticket, TicketMessage } from '@/services/communicationService';
import { useToast } from '@/store/notifications';
import { ChatConversation, ChatMessage } from '@/components/chat/ChatMessages';

export function useChat() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Converter Ticket para ChatConversation
  const ticketToConversation = (ticket: Ticket): ChatConversation => ({
    id: ticket.id,
    guestName: ticket.guestName,
    guestEmail: ticket.guestEmail,
    roomNumber: ticket.roomNumber,
    lastMessage: ticket.messages[ticket.messages.length - 1]?.content || ticket.description,
    lastMessageAt: new Date(ticket.messages[ticket.messages.length - 1]?.createdAt || ticket.updatedAt),
    unreadCount: ticket.messages.filter(m => !m.read && m.sender === 'guest').length,
    status: ticket.status === 'resolved' ? 'resolved' : ticket.status === 'in_progress' ? 'pending' : 'open',
    priority: ticket.priority,
  });

  // Converter TicketMessage para ChatMessage
  const ticketMessageToChatMessage = (message: TicketMessage): ChatMessage => ({
    id: message.id,
    content: message.content,
    sender: message.sender,
    senderName: message.senderName,
    createdAt: new Date(message.createdAt),
    read: message.read,
    status: message.read ? 'read' : 'delivered',
  });

  // Carregar conversas
  const loadConversations = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data } = await communicationService.getTickets(filters);
      const chatConversations = data.map(ticketToConversation);
      
      setConversations(chatConversations);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar conversas';
      setError(errorMessage);
      toast.error('Erro ao carregar conversas', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Selecionar conversa
  const selectConversation = useCallback(async (conversation: ChatConversation) => {
    try {
      setSelectedConversation(conversation);
      
      // Carregar mensagens da conversa
      const ticket = await communicationService.getTicket(conversation.id);
      const chatMessages = ticket.messages.map(ticketMessageToChatMessage);
      
      setMessages(chatMessages);

      // Marcar mensagens como lidas
      if (conversation.unreadCount > 0) {
        await communicationService.markMessagesAsRead(conversation.id);
        
        // Atualizar contador de não lidas
        setConversations(prev =>
          prev.map(conv =>
            conv.id === conversation.id
              ? { ...conv, unreadCount: 0 }
              : conv
          )
        );
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar mensagens';
      toast.error('Erro ao carregar mensagens', errorMessage);
    }
  }, [toast]);

  // Enviar mensagem
  const sendMessage = useCallback(async (content: string, senderName: string) => {
    if (!selectedConversation) return;

    const tempId = `temp-${Date.now()}`;
    const tempMessage: ChatMessage = {
      id: tempId,
      content,
      sender: 'staff',
      senderName,
      createdAt: new Date(),
      read: false,
      status: 'sending',
    };

    // Adicionar mensagem temporária
    setMessages(prev => [...prev, tempMessage]);

    try {
      // Enviar mensagem para a API
      const message = await communicationService.sendMessage(selectedConversation.id, {
        content,
        sender: 'staff',
        senderName,
      });

      // Substituir mensagem temporária pela real
      setMessages(prev =>
        prev.map(msg =>
          msg.id === tempId
            ? ticketMessageToChatMessage(message)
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
    } catch (err: any) {
      // Remover mensagem temporária em caso de erro
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
      
      const errorMessage = err.response?.data?.message || 'Erro ao enviar mensagem';
      toast.error('Erro ao enviar mensagem', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Resolver conversa
  const resolveConversation = useCallback(async () => {
    if (!selectedConversation) return;

    try {
      await communicationService.updateTicketStatus(selectedConversation.id, 'resolved');
      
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao resolver conversa';
      toast.error('Erro ao resolver conversa', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Fechar conversa
  const closeConversation = useCallback(async () => {
    if (!selectedConversation) return;

    try {
      await communicationService.closeTicket(selectedConversation.id);
      
      setConversations(prev =>
        prev.filter(conv => conv.id !== selectedConversation.id)
      );
      
      setSelectedConversation(null);
      setMessages([]);

      toast.info('Conversa fechada', 'A conversa foi fechada e removida da lista.');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao fechar conversa';
      toast.error('Erro ao fechar conversa', errorMessage);
    }
  }, [selectedConversation, toast]);

  // Buscar conversas
  const searchConversations = useCallback((query: string) => {
    loadConversations({ search: query });
  }, [loadConversations]);

  // Carregar conversas ao montar
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  return {
    conversations,
    messages,
    selectedConversation,
    loading,
    error,
    selectConversation,
    sendMessage,
    resolveConversation,
    closeConversation,
    searchConversations,
    refreshConversations: loadConversations,
  };
}













