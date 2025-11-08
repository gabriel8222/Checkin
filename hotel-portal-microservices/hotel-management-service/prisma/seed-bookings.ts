import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBookings() {
  console.log('🌱 Iniciando seed de bookings...');

  try {
    // Verificar se já existem bookings
    const bookingCount = await prisma.booking.count();
    
    if (bookingCount > 0) {
      console.log(`✅ Já existem ${bookingCount} bookings no banco.`);
      return;
    }

    // Buscar hotel existente ou criar um
    let hotel = await prisma.hotel.findFirst();
    
    if (!hotel) {
      console.log('📝 Criando hotel de exemplo...');
      hotel = await prisma.hotel.create({
        data: {
          name: 'Hotel Exemplo',
          cnpj: '12.345.678/0001-90',
          address: 'Rua Exemplo, 123',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234-567',
          phone: '(11) 98765-4321',
          email: 'contato@hotelexemplo.com',
          website: 'https://hotelexemplo.com',
          description: 'Hotel de exemplo para testes',
          amenities: ['Wi-Fi', 'Piscina', 'Estacionamento'],
        },
      });
      console.log('✅ Hotel criado!');
    }

    // Buscar quarto existente ou criar um
    let room = await prisma.room.findFirst({ where: { hotelId: hotel.id } });
    
    if (!room) {
      console.log('📝 Criando quarto de exemplo...');
      room = await prisma.room.create({
        data: {
          hotelId: hotel.id,
          number: '101',
          type: 'double',
          capacity: 2,
          price: 250.00,
          description: 'Quarto duplo confortável',
          amenities: ['TV', 'Ar-condicionado', 'Frigobar'],
          images: [],
        },
      });
      console.log('✅ Quarto criado!');
    }

    // Criar bookings de exemplo
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const bookings = [];

    // Check-ins de hoje (3 bookings)
    for (let i = 0; i < 3; i++) {
      const checkIn = new Date(hoje);
      checkIn.setDate(checkIn.getDate() + i);
      
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 5) + 2);

      bookings.push({
        hotelId: hotel.id,
        roomId: room.id,
        guestId: `guest-${i + 1}`,
        checkIn,
        checkOut,
        adults: Math.floor(Math.random() * 3) + 1,
        children: Math.floor(Math.random() * 2),
        status: i === 0 ? 'checked-in' : 'confirmed',
        totalAmount: 250.00 * Math.floor(Math.random() * 3 + 2),
        currency: 'BRL',
        notes: `Booking de exemplo ${i + 1}`,
      });
    }

    // Check-outs de hoje (2 bookings)
    for (let i = 0; i < 2; i++) {
      const checkIn = new Date(hoje);
      checkIn.setDate(checkIn.getDate() - Math.floor(Math.random() * 3 + 2));
      
      const checkOut = new Date(hoje);

      bookings.push({
        hotelId: hotel.id,
        roomId: room.id,
        guestId: `guest-out-${i + 1}`,
        checkIn,
        checkOut,
        adults: Math.floor(Math.random() * 3) + 1,
        children: Math.floor(Math.random() * 2),
        status: 'checked-out',
        totalAmount: 250.00 * Math.floor(Math.random() * 3 + 2),
        currency: 'BRL',
        notes: `Check-out de exemplo ${i + 1}`,
      });
    }

    // Bookings dos últimos 7 dias (15 bookings)
    for (let dia = 1; dia <= 7; dia++) {
      for (let i = 0; i < Math.floor(Math.random() * 3 + 1); i++) {
        const checkIn = new Date(hoje);
        checkIn.setDate(checkIn.getDate() - dia);
        
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 5) + 2);

        bookings.push({
          hotelId: hotel.id,
          roomId: room.id,
          guestId: `guest-past-${dia}-${i}`,
          checkIn,
          checkOut,
          adults: Math.floor(Math.random() * 3) + 1,
          children: Math.floor(Math.random() * 2),
          status: Math.random() > 0.5 ? 'confirmed' : 'checked-in',
          totalAmount: 250.00 * Math.floor(Math.random() * 3 + 2),
          currency: 'BRL',
          notes: `Booking passado dia -${dia}`,
        });
      }
    }

    // Inserir todos os bookings
    console.log(`📝 Criando ${bookings.length} bookings de exemplo...`);
    
    for (const booking of bookings) {
      await prisma.booking.create({ data: booking });
    }

    console.log('✅ Seed concluído com sucesso!');
    console.log(`📊 Total de bookings criados: ${bookings.length}`);

    // Mostrar estatísticas
    const totalBookings = await prisma.booking.count();
    const checkinsHoje = await prisma.booking.count({
      where: {
        checkIn: {
          gte: hoje,
          lt: new Date(hoje.getTime() + 24 * 60 * 60 * 1000),
        },
        status: { in: ['checked-in', 'confirmed'] },
      },
    });
    const checkoutsHoje = await prisma.booking.count({
      where: {
        checkOut: {
          gte: hoje,
          lt: new Date(hoje.getTime() + 24 * 60 * 60 * 1000),
        },
        status: { in: ['checked-out'] },
      },
    });

    console.log('\n📊 Estatísticas:');
    console.log(`   Total de bookings: ${totalBookings}`);
    console.log(`   Check-ins hoje: ${checkinsHoje}`);
    console.log(`   Check-outs hoje: ${checkoutsHoje}`);

  } catch (error) {
    console.error('❌ Erro ao fazer seed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedBookings()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

