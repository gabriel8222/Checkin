import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting communication service seed...');

  // Create communication channels
  const channels = await Promise.all([
    prisma.communicationChannel.upsert({
      where: { name: 'portal' },
      update: {},
      create: {
        name: 'portal',
        displayName: 'Portal do Hotel',
        type: 'PORTAL',
        config: {
          enabled: true,
          features: ['tickets', 'messages', 'notifications'],
        },
      },
    }),
    prisma.communicationChannel.upsert({
      where: { name: 'whatsapp' },
      update: {},
      create: {
        name: 'whatsapp',
        displayName: 'WhatsApp',
        type: 'WHATSAPP',
        config: {
          enabled: true,
          features: ['messages', 'notifications'],
          sessionPath: '/app/whatsapp-sessions',
        },
      },
    }),
    prisma.communicationChannel.upsert({
      where: { name: 'email' },
      update: {},
      create: {
        name: 'email',
        displayName: 'Email',
        type: 'EMAIL',
        config: {
          enabled: true,
          features: ['notifications', 'tickets'],
          provider: 'mailersend',
        },
      },
    }),
    prisma.communicationChannel.upsert({
      where: { name: 'sms' },
      update: {},
      create: {
        name: 'sms',
        displayName: 'SMS',
        type: 'SMS',
        config: {
          enabled: true,
          features: ['notifications'],
          provider: 'twilio',
        },
      },
    }),
  ]);

  console.log('✅ Communication channels created:', channels.map(c => c.name));

  // Create notification templates
  const templates = await Promise.all([
    prisma.notificationTemplate.upsert({
      where: { name: 'ticket_created' },
      update: {},
      create: {
        name: 'ticket_created',
        type: 'email',
        subject: 'Novo Ticket Criado - {{ticket.subject}}',
        content: `
          <h2>Novo Ticket Criado</h2>
          <p>Olá {{guest.name}},</p>
          <p>Seu ticket foi criado com sucesso!</p>
          <p><strong>Assunto:</strong> {{ticket.subject}}</p>
          <p><strong>Categoria:</strong> {{ticket.category}}</p>
          <p><strong>Prioridade:</strong> {{ticket.priority}}</p>
          <p><strong>Status:</strong> {{ticket.status}}</p>
          <p><strong>Número do Ticket:</strong> {{ticket.id}}</p>
          <p>Você pode acompanhar o status do seu ticket através do portal do hotel.</p>
          <p>Atenciosamente,<br>Equipe CheckIn Express</p>
        `,
        variables: ['guest.name', 'ticket.subject', 'ticket.category', 'ticket.priority', 'ticket.status', 'ticket.id'],
      },
    }),
    prisma.notificationTemplate.upsert({
      where: { name: 'ticket_assigned' },
      update: {},
      create: {
        name: 'ticket_assigned',
        type: 'email',
        subject: 'Ticket Atribuído - {{ticket.subject}}',
        content: `
          <h2>Ticket Atribuído</h2>
          <p>Olá {{staff.name}},</p>
          <p>Um novo ticket foi atribuído a você!</p>
          <p><strong>Assunto:</strong> {{ticket.subject}}</p>
          <p><strong>Categoria:</strong> {{ticket.category}}</p>
          <p><strong>Prioridade:</strong> {{ticket.priority}}</p>
          <p><strong>Hóspede:</strong> {{guest.name}}</p>
          <p><strong>Quarto:</strong> {{booking.roomNumber}}</p>
          <p>Por favor, acesse o portal para responder ao ticket.</p>
          <p>Atenciosamente,<br>Sistema CheckIn Express</p>
        `,
        variables: ['staff.name', 'ticket.subject', 'ticket.category', 'ticket.priority', 'guest.name', 'booking.roomNumber'],
      },
    }),
    prisma.notificationTemplate.upsert({
      where: { name: 'ticket_resolved' },
      update: {},
      create: {
        name: 'ticket_resolved',
        type: 'email',
        subject: 'Ticket Resolvido - {{ticket.subject}}',
        content: `
          <h2>Ticket Resolvido</h2>
          <p>Olá {{guest.name}},</p>
          <p>Seu ticket foi resolvido!</p>
          <p><strong>Assunto:</strong> {{ticket.subject}}</p>
          <p><strong>Resolvido por:</strong> {{staff.name}}</p>
          <p><strong>Data de Resolução:</strong> {{ticket.resolvedAt}}</p>
          <p>Obrigado por entrar em contato conosco!</p>
          <p>Atenciosamente,<br>Equipe CheckIn Express</p>
        `,
        variables: ['guest.name', 'ticket.subject', 'staff.name', 'ticket.resolvedAt'],
      },
    }),
    prisma.notificationTemplate.upsert({
      where: { name: 'message_received' },
      update: {},
      create: {
        name: 'message_received',
        type: 'whatsapp',
        subject: null,
        content: 'Olá {{guest.name}}! Recebemos sua mensagem sobre "{{ticket.subject}}". Nossa equipe está trabalhando para responder o mais rápido possível. Obrigado!',
        variables: ['guest.name', 'ticket.subject'],
      },
    }),
    prisma.notificationTemplate.upsert({
      where: { name: 'checkin_reminder' },
      update: {},
      create: {
        name: 'checkin_reminder',
        type: 'whatsapp',
        subject: null,
        content: 'Olá {{guest.name}}! Lembramos que seu check-in é hoje às {{booking.checkInTime}}. Se precisar de ajuda, entre em contato conosco!',
        variables: ['guest.name', 'booking.checkInTime'],
      },
    }),
  ]);

  console.log('✅ Notification templates created:', templates.map(t => t.name));

  // Create sample guest
  const sampleGuest = await prisma.guest.upsert({
    where: { id: 'guest-sample-1' },
    update: {},
    create: {
      id: 'guest-sample-1',
      name: 'João Silva',
      email: 'joao.silva@email.com',
      phone: '+55 11 99999-1111',
      document: '123.456.789-00',
    },
  });

  console.log('✅ Sample guest created:', { id: sampleGuest.id, name: sampleGuest.name });

  // Create sample booking
  const sampleBooking = await prisma.booking.upsert({
    where: { id: 'booking-sample-1' },
    update: {},
    create: {
      id: 'booking-sample-1',
      hotelId: 'hotel-sample-1',
      roomId: 'room-101',
      guestId: sampleGuest.id,
      checkIn: new Date('2025-01-15T14:00:00Z'),
      checkOut: new Date('2025-01-18T12:00:00Z'),
      adults: 2,
      children: 0,
      status: 'checked-in',
      totalAmount: 899.97,
      notes: 'Reserva de exemplo para testes de comunicação',
    },
  });

  console.log('✅ Sample booking created:', { id: sampleBooking.id, status: sampleBooking.status });

  // Create sample tickets
  const sampleTickets = await Promise.all([
    prisma.ticket.upsert({
      where: { id: 'ticket-1' },
      update: {},
      create: {
        id: 'ticket-1',
        hotelId: 'hotel-sample-1',
        guestId: sampleGuest.id,
        bookingId: sampleBooking.id,
        subject: 'Problema com ar condicionado',
        description: 'O ar condicionado do quarto 101 não está funcionando corretamente. Está muito quente e não consegue resfriar o ambiente.',
        category: 'MAINTENANCE',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        assignedTo: 'staff-1',
        assignedAt: new Date('2025-01-15T15:00:00Z'),
        tags: ['ar-condicionado', 'manutenção', 'quarto-101'],
        metadata: {
          roomNumber: '101',
          issueType: 'air_conditioning',
          urgency: 'high',
        },
      },
    }),
    prisma.ticket.upsert({
      where: { id: 'ticket-2' },
      update: {},
      create: {
        id: 'ticket-2',
        hotelId: 'hotel-sample-1',
        guestId: sampleGuest.id,
        bookingId: sampleBooking.id,
        subject: 'Solicitação de toalhas extras',
        description: 'Preciso de toalhas extras para o quarto 101. Podem enviar por favor?',
        category: 'SERVICE',
        priority: 'MEDIUM',
        status: 'RESOLVED',
        assignedTo: 'staff-2',
        assignedAt: new Date('2025-01-15T16:00:00Z'),
        resolvedAt: new Date('2025-01-15T16:30:00Z'),
        tags: ['toalhas', 'serviço', 'quarto-101'],
        metadata: {
          roomNumber: '101',
          serviceType: 'housekeeping',
          items: ['toalhas extras'],
        },
      },
    }),
    prisma.ticket.upsert({
      where: { id: 'ticket-3' },
      update: {},
      create: {
        id: 'ticket-3',
        hotelId: 'hotel-sample-1',
        guestId: sampleGuest.id,
        bookingId: sampleBooking.id,
        subject: 'Dúvida sobre horário do restaurante',
        description: 'Gostaria de saber o horário de funcionamento do restaurante e se preciso fazer reserva.',
        category: 'SERVICE',
        priority: 'LOW',
        status: 'CLOSED',
        assignedTo: 'staff-3',
        assignedAt: new Date('2025-01-15T17:00:00Z'),
        resolvedAt: new Date('2025-01-15T17:15:00Z'),
        closedAt: new Date('2025-01-15T17:20:00Z'),
        tags: ['restaurante', 'horário', 'reserva'],
        metadata: {
          roomNumber: '101',
          serviceType: 'restaurant',
          question: 'horário de funcionamento',
        },
      },
    }),
  ]);

  console.log('✅ Sample tickets created:', sampleTickets.map(t => ({ 
    id: t.id, 
    subject: t.subject, 
    status: t.status,
    category: t.category,
    priority: t.priority 
  })));

  // Create sample messages for tickets
  const sampleMessages = await Promise.all([
    // Ticket 1 - Air conditioning issue
    prisma.message.upsert({
      where: { id: 'message-1' },
      update: {},
      create: {
        id: 'message-1',
        ticketId: sampleTickets[0].id,
        senderId: sampleGuest.id,
        senderType: 'GUEST',
        content: 'Olá, o ar condicionado do meu quarto não está funcionando. Está muito quente aqui.',
        messageType: 'TEXT',
        channel: 'PORTAL',
        isRead: true,
        readAt: new Date('2025-01-15T15:05:00Z'),
        metadata: {
          roomNumber: '101',
          issueType: 'air_conditioning',
        },
      },
    }),
    prisma.message.upsert({
      where: { id: 'message-2' },
      update: {},
      create: {
        id: 'message-2',
        ticketId: sampleTickets[0].id,
        senderId: 'staff-1',
        senderType: 'HOTEL_STAFF',
        content: 'Olá João! Entendemos o problema. Nossa equipe técnica já foi notificada e está a caminho do seu quarto. Eles devem chegar em aproximadamente 15 minutos.',
        messageType: 'TEXT',
        channel: 'PORTAL',
        isRead: true,
        readAt: new Date('2025-01-15T15:10:00Z'),
        metadata: {
          staffName: 'Maria Santos',
          department: 'manutenção',
        },
      },
    }),
    prisma.message.upsert({
      where: { id: 'message-3' },
      update: {},
      create: {
        id: 'message-3',
        ticketId: sampleTickets[0].id,
        senderId: sampleGuest.id,
        senderType: 'GUEST',
        content: 'Perfeito! Obrigado pela rapidez.',
        messageType: 'TEXT',
        channel: 'PORTAL',
        isRead: true,
        readAt: new Date('2025-01-15T15:12:00Z'),
      },
    }),

    // Ticket 2 - Extra towels
    prisma.message.upsert({
      where: { id: 'message-4' },
      update: {},
      create: {
        id: 'message-4',
        ticketId: sampleTickets[1].id,
        senderId: sampleGuest.id,
        senderType: 'GUEST',
        content: 'Bom dia! Preciso de toalhas extras para o quarto 101.',
        messageType: 'TEXT',
        channel: 'WHATSAPP',
        isRead: true,
        readAt: new Date('2025-01-15T16:05:00Z'),
        metadata: {
          whatsappMessageId: 'wa_msg_123456',
          roomNumber: '101',
        },
      },
    }),
    prisma.message.upsert({
      where: { id: 'message-5' },
      update: {},
      create: {
        id: 'message-5',
        ticketId: sampleTickets[1].id,
        senderId: 'staff-2',
        senderType: 'HOTEL_STAFF',
        content: 'Bom dia João! Claro, as toalhas extras serão entregues em seu quarto em aproximadamente 10 minutos.',
        messageType: 'TEXT',
        channel: 'WHATSAPP',
        isRead: true,
        readAt: new Date('2025-01-15T16:08:00Z'),
        metadata: {
          staffName: 'Ana Costa',
          department: 'housekeeping',
          whatsappMessageId: 'wa_msg_123457',
        },
      },
    }),

    // Ticket 3 - Restaurant hours
    prisma.message.upsert({
      where: { id: 'message-6' },
      update: {},
      create: {
        id: 'message-6',
        ticketId: sampleTickets[2].id,
        senderId: sampleGuest.id,
        senderType: 'GUEST',
        content: 'Olá! Qual o horário de funcionamento do restaurante?',
        messageType: 'TEXT',
        channel: 'PORTAL',
        isRead: true,
        readAt: new Date('2025-01-15T17:05:00Z'),
      },
    }),
    prisma.message.upsert({
      where: { id: 'message-7' },
      update: {},
      create: {
        id: 'message-7',
        ticketId: sampleTickets[2].id,
        senderId: 'staff-3',
        senderType: 'HOTEL_STAFF',
        content: 'Olá João! Nosso restaurante funciona das 6h às 23h. O café da manhã é servido das 6h às 10h, almoço das 12h às 15h e jantar das 18h às 23h. Não é necessário fazer reserva.',
        messageType: 'TEXT',
        channel: 'PORTAL',
        isRead: true,
        readAt: new Date('2025-01-15T17:10:00Z'),
        metadata: {
          staffName: 'Carlos Ferreira',
          department: 'recepção',
        },
      },
    }),
  ]);

  console.log('✅ Sample messages created:', sampleMessages.map(m => ({ 
    id: m.id, 
    ticketId: m.ticketId,
    senderType: m.senderType,
    channel: m.channel,
    content: m.content.substring(0, 50) + '...'
  })));

  // Create ticket history
  const ticketHistory = await Promise.all([
    prisma.ticketHistory.upsert({
      where: { id: 'history-1' },
      update: {},
      create: {
        id: 'history-1',
        ticketId: sampleTickets[0].id,
        action: 'created',
        performedBy: sampleGuest.id,
        performedAt: new Date('2025-01-15T15:00:00Z'),
        notes: 'Ticket criado pelo hóspede via portal',
      },
    }),
    prisma.ticketHistory.upsert({
      where: { id: 'history-2' },
      update: {},
      create: {
        id: 'history-2',
        ticketId: sampleTickets[0].id,
        action: 'assigned',
        oldValue: null,
        newValue: 'staff-1',
        performedBy: 'system',
        performedAt: new Date('2025-01-15T15:00:00Z'),
        notes: 'Ticket atribuído automaticamente à equipe de manutenção',
      },
    }),
    prisma.ticketHistory.upsert({
      where: { id: 'history-3' },
      update: {},
      create: {
        id: 'history-3',
        ticketId: sampleTickets[0].id,
        action: 'status_changed',
        oldValue: 'OPEN',
        newValue: 'IN_PROGRESS',
        performedBy: 'staff-1',
        performedAt: new Date('2025-01-15T15:05:00Z'),
        notes: 'Status alterado para em andamento',
      },
    }),
  ]);

  console.log('✅ Ticket history created:', ticketHistory.map(h => ({ 
    id: h.id, 
    ticketId: h.ticketId,
    action: h.action,
    performedBy: h.performedBy
  })));

  console.log('🎉 Communication service seed completed successfully!');
  console.log('\n📋 Sample data created:');
  console.log(`Communication Channels: ${channels.length} channels`);
  console.log(`Notification Templates: ${templates.length} templates`);
  console.log(`Sample Guest: ${sampleGuest.name} (${sampleGuest.email})`);
  console.log(`Sample Booking: ${sampleBooking.id} (${sampleBooking.status})`);
  console.log(`Sample Tickets: ${sampleTickets.length} tickets`);
  console.log(`Sample Messages: ${sampleMessages.length} messages`);
  console.log(`Ticket History: ${ticketHistory.length} history entries`);
  console.log('\n🔧 Sample data includes:');
  console.log('- Communication channels: Portal, WhatsApp, Email, SMS');
  console.log('- Notification templates: Ticket created, assigned, resolved, message received, check-in reminder');
  console.log('- Sample guest with contact information');
  console.log('- Sample booking with check-in/out dates');
  console.log('- Sample tickets: Air conditioning issue, extra towels, restaurant hours');
  console.log('- Sample messages across different channels (Portal, WhatsApp)');
  console.log('- Ticket history tracking all actions');
  console.log('\n📱 Communication features:');
  console.log('- Multi-channel support (Portal, WhatsApp, Email, SMS)');
  console.log('- Ticket categorization and prioritization');
  console.log('- Message threading and history');
  console.log('- Notification templates with variables');
  console.log('- Ticket assignment and status tracking');
  console.log('- Real-time WebSocket updates');
  console.log('- Event streaming via Kafka');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
