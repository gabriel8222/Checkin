import api from './api';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  guestId?: string;
  guestName: string;
  guestEmail: string;
  roomNumber?: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  content: string;
  sender: 'guest' | 'staff';
  senderName: string;
  senderId?: string;
  read: boolean;
  createdAt: string;
}

export interface CreateTicketDto {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  guestName: string;
  guestEmail: string;
  roomNumber?: string;
}

export interface SendMessageDto {
  content: string;
  sender: 'guest' | 'staff';
  senderName: string;
}

export interface TicketFilters {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
}

class CommunicationService {
  private baseUrl = '/communications';

  async getTickets(filters: TicketFilters = {}): Promise<{ data: Ticket[]; total: number }> {
    try {
      const response = await api.get(`${this.baseUrl}/tickets`, { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching tickets:', error);
      throw error;
    }
  }

  async getTicket(id: string): Promise<Ticket> {
    try {
      const response = await api.get(`${this.baseUrl}/tickets/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching ticket:', error);
      throw error;
    }
  }

  async createTicket(data: CreateTicketDto): Promise<Ticket> {
    try {
      const response = await api.post(`${this.baseUrl}/tickets`, data);
      return response.data;
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw error;
    }
  }

  async updateTicketStatus(id: string, status: Ticket['status']): Promise<Ticket> {
    try {
      const response = await api.patch(`${this.baseUrl}/tickets/${id}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating ticket status:', error);
      throw error;
    }
  }

  async closeTicket(id: string): Promise<void> {
    try {
      await api.delete(`${this.baseUrl}/tickets/${id}`);
    } catch (error) {
      console.error('Error closing ticket:', error);
      throw error;
    }
  }

  async sendMessage(ticketId: string, data: SendMessageDto): Promise<TicketMessage> {
    try {
      const response = await api.post(`${this.baseUrl}/tickets/${ticketId}/messages`, data);
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async markMessagesAsRead(ticketId: string): Promise<void> {
    try {
      await api.patch(`${this.baseUrl}/tickets/${ticketId}/messages/read`);
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  async getUnreadCount(): Promise<number> {
    try {
      const response = await api.get(`${this.baseUrl}/tickets/unread/count`);
      return response.data.count || 0;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }
}

export const communicationService = new CommunicationService();
export default communicationService;



