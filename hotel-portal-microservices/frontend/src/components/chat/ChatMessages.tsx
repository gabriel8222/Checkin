'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, MoreVertical, Check, CheckCheck, Clock, User } from 'lucide-react';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'guest' | 'staff';
  senderName: string;
  createdAt: Date;
  read?: boolean;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface ChatConversation {
  id: string;
  guestName: string;
  guestEmail: string;
  roomNumber?: string;
  status: 'open' | 'resolved' | 'pending';
  priority: 'low' | 'medium' | 'high';
}

interface ChatMessagesProps {
  conversation: ChatConversation | null;
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  onCloseChat?: () => void;
  onResolveChat?: () => void;
  currentUserName?: string;
}

export default function ChatMessages({
  conversation,
  messages,
  onSendMessage,
  onCloseChat,
  onResolveChat,
  currentUserName = 'Você'
}: ChatMessagesProps) {
  const [messageInput, setMessageInput] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageInput.trim()) {
      onSendMessage(messageInput.trim());
      setMessageInput('');
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffDays = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hoje';
    if (diffDays === 1) return 'Ontem';
    return messageDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const getMessageStatus = (message: ChatMessage) => {
    if (message.sender === 'guest') return null;

    switch (message.status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-600">
        <div className="text-center">
          <User className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Selecione uma conversa</p>
          <p className="text-sm mt-2">Escolha uma conversa da lista para visualizar as mensagens</p>
        </div>
      </div>
    );
  }

  // Agrupar mensagens por data
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.createdAt);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, ChatMessage[]>);

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold">
              {conversation.guestName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {conversation.guestName}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {conversation.roomNumber ? `Quarto ${conversation.roomNumber}` : conversation.guestEmail}
              </p>
            </div>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                <button
                  onClick={() => {
                    onResolveChat?.();
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg"
                >
                  Marcar como resolvido
                </button>
                <button
                  onClick={() => {
                    onCloseChat?.();
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg"
                >
                  Fechar conversa
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50 dark:bg-gray-900">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date}>
            {/* Date Separator */}
            <div className="flex items-center justify-center mb-4">
              <span className="px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
                {date}
              </span>
            </div>

            {/* Messages */}
            {dateMessages.map((message, index) => {
              const isStaff = message.sender === 'staff';
              const showAvatar = index === 0 || dateMessages[index - 1].sender !== message.sender;
              
              return (
                <div
                  key={message.id}
                  className={`flex gap-2 mb-3 ${isStaff ? 'justify-end' : 'justify-start'}`}
                >
                  {!isStaff && showAvatar && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {message.senderName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {!isStaff && !showAvatar && <div className="w-8" />}
                  
                  <div className={`flex flex-col ${isStaff ? 'items-end' : 'items-start'} max-w-[70%]`}>
                    {showAvatar && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-1">
                        {isStaff ? currentUserName : message.senderName}
                      </span>
                    )}
                    <div
                      className={`px-4 py-2 rounded-2xl ${
                        isStaff
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-bl-md'
                      }`}
                    >
                      <p className={`text-sm whitespace-pre-wrap break-words ${
                        isStaff ? 'text-white' : 'text-gray-900 dark:text-white'
                      }`}>{message.content}</p>
                    </div>
                    <div className="flex items-center gap-1 mt-1 px-1">
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        {formatTime(message.createdAt)}
                      </span>
                      {getMessageStatus(message)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              rows={1}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-32"
              style={{ minHeight: '40px' }}
            />
          </div>

          <button
            type="submit"
            disabled={!messageInput.trim()}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Pressione Enter para enviar, Shift + Enter para nova linha
        </p>
      </div>
    </div>
  );
}

