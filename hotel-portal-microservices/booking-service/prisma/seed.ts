import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do Booking Service...');

  // Limpar dados existentes
  console.log('🗑️  Limpando dados existentes...');
  await prisma.payment.deleteMany();
  await prisma.consumption.deleteMany();
  await prisma.fNRH.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.roomType.deleteMany();

  // Criar tipos de quarto
  console.log('🏨 Criando tipos de quarto...');
  const roomTypes = await Promise.all([
    prisma.roomType.create({
      data: {
        name: 'Standard',
        description: 'Quarto padrão com cama de casal',
        baseCapacity: 2,
        basePrice: 150.00,
        amenities: ['TV', 'Ar Condicionado', 'WiFi'],
        services: ['Limpeza Diária', 'Frigobar'],
        isActive: true,
      },
    }),
    prisma.roomType.create({
      data: {
        name: 'Deluxe',
        description: 'Quarto deluxe com cama king size',
        baseCapacity: 2,
        basePrice: 250.00,
        amenities: ['TV 4K', 'Ar Condicionado', 'WiFi', 'Varanda'],
        services: ['Limpeza Diária', 'Frigobar', 'Room Service'],
        isActive: true,
      },
    }),
    prisma.roomType.create({
      data: {
        name: 'Suite',
        description: 'Suíte de luxo com sala separada',
        baseCapacity: 4,
        basePrice: 450.00,
        amenities: ['TV 4K', 'Ar Condicionado', 'WiFi', 'Varanda', 'Banheira de Hidromassagem'],
        services: ['Limpeza Diária', 'Frigobar', 'Room Service', 'Concierge'],
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${roomTypes.length} tipos de quarto criados`);

  // Buscar hotéis existentes (criados pelo seed do hotel-management-service)
  console.log('🔍 Buscando hotéis existentes...');
  
  // Criar hotéis caso não existam
  const existingHotels = await prisma.hotel.findMany();
  let hotels = existingHotels;

  if (existingHotels.length === 0) {
    console.log('🏨 Nenhum hotel encontrado, criando hotéis de teste...');
    hotels = await Promise.all([
      prisma.hotel.create({
        data: {
          name: 'Hotel CheckIn Express São Paulo',
          cnpj: '12.345.678/0001-90',
          address: 'Av. Paulista, 1000',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01310-100',
          phone: '+55 11 3333-4444',
          email: 'sp@checkinexpress.com',
          isActive: true,
        },
      }),
      prisma.hotel.create({
        data: {
          name: 'Hotel CheckIn Express Rio de Janeiro',
          cnpj: '98.765.432/0001-10',
          address: 'Av. Atlântica, 500',
          city: 'Rio de Janeiro',
          state: 'RJ',
          zipCode: '22070-000',
          phone: '+55 21 2222-3333',
          email: 'rj@checkinexpress.com',
          isActive: true,
        },
      }),
      prisma.hotel.create({
        data: {
          name: 'Hotel CheckIn Express Brasília',
          cnpj: '11.222.333/0001-44',
          address: 'SHS Quadra 6, Conjunto A',
          city: 'Brasília',
          state: 'DF',
          zipCode: '70322-915',
          phone: '+55 61 3344-5566',
          email: 'bsb@checkinexpress.com',
          isActive: true,
        },
      }),
    ]);
    console.log(`✅ ${hotels.length} hotéis criados`);
  } else {
    console.log(`✅ ${hotels.length} hotéis encontrados`);
  }

  // Criar quartos para cada hotel
  console.log('🛏️  Criando quartos...');
  const rooms = [];
  for (const hotel of hotels) {
    for (let i = 1; i <= 10; i++) {
      const roomType = roomTypes[i % roomTypes.length];
      const room = await prisma.room.create({
        data: {
          hotelId: hotel.id,
          roomTypeId: roomType.id,
          number: `${(hotels.indexOf(hotel) + 1)}0${i}`,
          type: roomType.name.toLowerCase(),
          capacity: roomType.baseCapacity,
          price: roomType.basePrice,
          description: `${roomType.name} - ${hotel.name}`,
          amenities: roomType.amenities,
          keyCode: `KEY-${hotel.id.substring(0, 4)}-${i.toString().padStart(3, '0')}`,
          isActive: true,
        },
      });
      rooms.push(room);
    }
  }
  console.log(`✅ ${rooms.length} quartos criados`);

  // Criar hóspedes de teste
  console.log('👤 Criando hóspedes...');
  const guests = await Promise.all([
    prisma.guest.create({
      data: {
        name: 'João Silva',
        email: 'joao.silva@email.com',
        phone: '+55 11 98888-7777',
        document: '12345678900',
        birthDate: new Date('1985-05-15'),
        nationality: 'Brasileiro',
        address: 'Rua das Flores, 123',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01234-567',
        isActive: true,
      },
    }),
    prisma.guest.create({
      data: {
        name: 'Maria Santos',
        email: 'maria.santos@email.com',
        phone: '+55 21 97777-6666',
        document: '98765432100',
        birthDate: new Date('1990-08-20'),
        nationality: 'Brasileiro',
        address: 'Av. Copacabana, 456',
        city: 'Rio de Janeiro',
        state: 'RJ',
        zipCode: '22070-001',
        isActive: true,
      },
    }),
    prisma.guest.create({
      data: {
        name: 'Carlos Oliveira',
        email: 'carlos.oliveira@email.com',
        phone: '+55 61 96666-5555',
        document: '45678912300',
        birthDate: new Date('1982-12-10'),
        nationality: 'Brasileiro',
        address: 'SQN 308, Bloco A',
        city: 'Brasília',
        state: 'DF',
        zipCode: '70747-000',
        isActive: true,
      },
    }),
    prisma.guest.create({
      data: {
        name: 'Ana Costa',
        email: 'ana.costa@email.com',
        phone: '+55 11 95555-4444',
        document: '32165498700',
        birthDate: new Date('1995-03-25'),
        nationality: 'Brasileiro',
        address: 'Rua Augusta, 789',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01305-000',
        isActive: true,
      },
    }),
    prisma.guest.create({
      data: {
        name: 'Pedro Almeida',
        email: 'pedro.almeida@email.com',
        phone: '+55 21 94444-3333',
        document: '78912345600',
        birthDate: new Date('1988-07-18'),
        nationality: 'Brasileiro',
        address: 'Rua Ipanema, 321',
        city: 'Rio de Janeiro',
        state: 'RJ',
        zipCode: '22410-000',
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${guests.length} hóspedes criados`);

  // Criar reservas para cada hotel
  console.log('📅 Criando reservas...');
  const bookings = [];
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  // Embedding facial simulado (representando a foto do usuário)
  // Em produção, isso viria do serviço de reconhecimento facial
  const facialEmbedding = {
    captured: true,
    confidence: 0.95,
    timestamp: new Date().toISOString(),
    provider: 'insightface',
    modelVersion: 'buffalo_l',
    note: 'Foto vinculada durante seed para testes',
  };

  // Reserva confirmada para check-in hoje (SP - João)
  const booking1 = await prisma.booking.create({
    data: {
      hotelId: hotels[0].id,
      roomId: rooms[0].id,
      guestId: guests[0].id,
      checkIn: today,
      checkOut: nextWeek,
      adults: 2,
      children: 0,
      status: 'confirmed',
      approvalStatus: 'approved',
      approvedAt: new Date(),
      totalAmount: 1050.00, // 7 days * 150
      currency: 'BRL',
      notes: 'Reserva para teste de check-in com foto vinculada',
      facialRecognitionData: facialEmbedding,
    },
  });
  bookings.push(booking1);

  // Reserva confirmada para check-in hoje (RJ - Maria)
  const booking2 = await prisma.booking.create({
    data: {
      hotelId: hotels[1].id,
      roomId: rooms[10].id,
      guestId: guests[1].id,
      checkIn: today,
      checkOut: nextWeek,
      adults: 1,
      children: 1,
      status: 'confirmed',
      approvalStatus: 'approved',
      approvedAt: new Date(),
      totalAmount: 1750.00, // 7 days * 250
      currency: 'BRL',
      notes: 'Reserva para teste de check-in com foto vinculada',
      facialRecognitionData: facialEmbedding,
    },
  });
  bookings.push(booking2);

  // Reserva confirmada para check-in hoje (BSB - Carlos)
  const booking3 = await prisma.booking.create({
    data: {
      hotelId: hotels[2].id,
      roomId: rooms[20].id,
      guestId: guests[2].id,
      checkIn: today,
      checkOut: nextWeek,
      adults: 2,
      children: 2,
      status: 'confirmed',
      approvalStatus: 'approved',
      approvedAt: new Date(),
      totalAmount: 3150.00, // 7 days * 450
      currency: 'BRL',
      notes: 'Reserva para teste de check-in com foto vinculada',
      facialRecognitionData: facialEmbedding,
    },
  });
  bookings.push(booking3);

  // Reserva já com check-in feito (para teste de check-out)
  const booking4 = await prisma.booking.create({
    data: {
      hotelId: hotels[0].id,
      roomId: rooms[1].id,
      guestId: guests[3].id,
      checkIn: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      checkOut: tomorrow,
      adults: 1,
      children: 0,
      status: 'checked-in',
      approvalStatus: 'approved',
      approvedAt: new Date(),
      checkedInAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
      facialRecognitionId: `FACIAL_${Date.now()}_1`,
      facialRecognitionAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
      facialRecognitionData: facialEmbedding,
      keyCode: rooms[1].keyCode,
      keyAssignedAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
      totalAmount: 600.00, // 4 days * 150
      currency: 'BRL',
      notes: 'Reserva para teste de check-out com foto vinculada',
    },
  });
  bookings.push(booking4);

  // Reserva já com check-in feito (para teste de check-out)
  const booking5 = await prisma.booking.create({
    data: {
      hotelId: hotels[1].id,
      roomId: rooms[11].id,
      guestId: guests[4].id,
      checkIn: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      checkOut: today,
      adults: 2,
      children: 0,
      status: 'checked-in',
      approvalStatus: 'approved',
      approvedAt: new Date(),
      checkedInAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      facialRecognitionId: `FACIAL_${Date.now()}_2`,
      facialRecognitionAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      facialRecognitionData: facialEmbedding,
      keyCode: rooms[11].keyCode,
      keyAssignedAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      totalAmount: 1500.00, // 6 days * 250
      currency: 'BRL',
      notes: 'Reserva para teste de check-out com foto vinculada',
    },
  });
  bookings.push(booking5);

  console.log(`✅ ${bookings.length} reservas criadas`);

  // Criar consumos para reservas com check-in
  console.log('🍽️  Criando consumos...');
  const consumptions = await Promise.all([
    prisma.consumption.create({
      data: {
        bookingId: booking4.id,
        hotelId: booking4.hotelId,
        guestId: booking4.guestId,
        description: 'Café da manhã',
        quantity: 3,
        unitPrice: 35.00,
        totalPrice: 105.00,
        category: 'food',
        consumedAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.consumption.create({
      data: {
        bookingId: booking4.id,
        hotelId: booking4.hotelId,
        guestId: booking4.guestId,
        description: 'Frigobar',
        quantity: 1,
        unitPrice: 45.00,
        totalPrice: 45.00,
        category: 'beverage',
        consumedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.consumption.create({
      data: {
        bookingId: booking5.id,
        hotelId: booking5.hotelId,
        guestId: booking5.guestId,
        description: 'Room Service - Jantar',
        quantity: 2,
        unitPrice: 85.00,
        totalPrice: 170.00,
        category: 'food',
        consumedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.consumption.create({
      data: {
        bookingId: booking5.id,
        hotelId: booking5.hotelId,
        guestId: booking5.guestId,
        description: 'Lavanderia',
        quantity: 1,
        unitPrice: 120.00,
        totalPrice: 120.00,
        category: 'service',
        consumedAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);
  console.log(`✅ ${consumptions.length} consumos criados`);

  // Resumo das reservas
  console.log('\n📋 RESUMO DAS RESERVAS CRIADAS:');
  console.log('================================\n');

  for (const booking of bookings) {
    const hotel = hotels.find(h => h.id === booking.hotelId);
    const room = rooms.find(r => r.id === booking.roomId);
    const guest = guests.find(g => g.id === booking.guestId);
    
    console.log(`🏨 Hotel: ${hotel?.name}`);
    console.log(`👤 Hóspede: ${guest?.name} (CPF: ${guest?.document})`);
    console.log(`🛏️  Quarto: ${room?.number} (${room?.type})`);
    console.log(`📅 Check-in: ${booking.checkIn.toLocaleDateString('pt-BR')}`);
    console.log(`📅 Check-out: ${booking.checkOut.toLocaleDateString('pt-BR')}`);
    console.log(`📊 Status: ${booking.status}`);
    console.log(`💰 Valor Total: R$ ${booking.totalAmount.toFixed(2)}`);
    console.log(`🔑 ID da Reserva: ${booking.id}`);
    console.log('---\n');
  }

  console.log('\n✅ Seed concluído com sucesso!');
  console.log('\n💡 CÓDIGOS PARA TESTE NO TOTEM:');
  console.log('================================\n');
  console.log('📝 Para QR Code, use o formato JSON:');
  console.log(`{"reservationCode":"${booking1.id}","cpf":"${guests[0].document}"}`);
  console.log(`{"reservationCode":"${booking2.id}","cpf":"${guests[1].document}"}`);
  console.log(`{"reservationCode":"${booking3.id}","cpf":"${guests[2].document}"}`);
  console.log('\n📝 Para código manual, use apenas o ID:');
  console.log(`Check-in: ${booking1.id.substring(0, 8).toUpperCase()}`);
  console.log(`Check-in: ${booking2.id.substring(0, 8).toUpperCase()}`);
  console.log(`Check-in: ${booking3.id.substring(0, 8).toUpperCase()}`);
  console.log(`Check-out: ${booking4.id.substring(0, 8).toUpperCase()}`);
  console.log(`Check-out: ${booking5.id.substring(0, 8).toUpperCase()}`);
  console.log('\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
