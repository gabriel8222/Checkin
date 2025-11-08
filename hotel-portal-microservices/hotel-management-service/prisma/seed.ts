import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpar dados existentes (opcional - comente se não quiser limpar)
  console.log('🗑️  Limpando dados existentes...');
  await prisma.consumption.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotelUser.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.portalUser.deleteMany();
  await prisma.hotelNetwork.deleteMany();

  // Criar rede de hotéis
  console.log('🏢 Criando rede de hotéis...');
  const network = await prisma.hotelNetwork.create({
    data: {
      name: 'CheckIn Express Network',
      description: 'Rede de hotéis com check-in automatizado',
      isActive: true,
    },
  });

  // Criar hotéis
  console.log('🏨 Criando hotéis...');
  
  const hotel1 = await prisma.hotel.create({
    data: {
      name: 'Hotel CheckIn Express São Paulo',
      cnpj: '12.345.678/0001-90',
      address: 'Av. Paulista, 1000',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
      phone: '+55 11 3333-4444',
      email: 'sp@checkinexpress.com',
      website: 'https://checkinexpress.com',
      description: 'Hotel moderno com sistema de check-in automatizado no coração de São Paulo',
      amenities: ['wifi', 'estacionamento', 'academia', 'piscina', 'restaurante', 'bar'],
      hotelNetworkId: network.id,
      isActive: true,
    },
  });

  const hotel2 = await prisma.hotel.create({
    data: {
      name: 'Hotel CheckIn Express Rio de Janeiro',
      cnpj: '98.765.432/0001-10',
      address: 'Av. Atlântica, 500',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '22070-000',
      phone: '+55 21 2222-3333',
      email: 'rj@checkinexpress.com',
      website: 'https://checkinexpress.com',
      description: 'Hotel em Copacabana com vista para o mar e check-in automatizado',
      amenities: ['wifi', 'estacionamento', 'piscina', 'restaurante', 'bar', 'spa'],
      hotelNetworkId: network.id,
      isActive: true,
    },
  });

  const hotel3 = await prisma.hotel.create({
    data: {
      name: 'Hotel CheckIn Express Brasília',
      cnpj: '11.222.333/0001-44',
      address: 'SHS Quadra 6, Conjunto A',
      city: 'Brasília',
      state: 'DF',
      zipCode: '70322-915',
      phone: '+55 61 3344-5566',
      email: 'bsb@checkinexpress.com',
      website: 'https://checkinexpress.com',
      description: 'Hotel de negócios com tecnologia de ponta para check-in rápido',
      amenities: ['wifi', 'estacionamento', 'academia', 'sala_reunioes', 'restaurante'],
      hotelNetworkId: network.id,
      isActive: true,
    },
  });

  // Criar quartos para cada hotel
  console.log('🛏️  Criando quartos...');
  
  const roomTypes = [
    { type: 'single', capacity: 1, price: 150.00, description: 'Quarto Single Standard' },
    { type: 'double', capacity: 2, price: 220.00, description: 'Quarto Double Standard' },
    { type: 'suite', capacity: 3, price: 350.00, description: 'Suíte Executiva' },
    { type: 'deluxe', capacity: 4, price: 500.00, description: 'Suíte Deluxe com Varanda' },
  ];

  const hotels = [hotel1, hotel2, hotel3];

  for (const hotel of hotels) {
    for (let floor = 1; floor <= 3; floor++) {
      for (let roomNum = 1; roomNum <= 10; roomNum++) {
        const roomNumber = `${floor}${roomNum.toString().padStart(2, '0')}`;
        const roomTypeIndex = Math.floor(Math.random() * roomTypes.length);
        const roomType = roomTypes[roomTypeIndex];

        await prisma.room.create({
          data: {
            hotelId: hotel.id,
            number: roomNumber,
            type: roomType.type,
            capacity: roomType.capacity,
            price: roomType.price,
            description: roomType.description,
            amenities: ['tv', 'ar_condicionado', 'minibar', 'cofre', 'banheiro_privativo'],
            images: [],
            isActive: true,
          },
        });
      }
    }
  }

  // Criar usuário admin do portal
  console.log('👤 Criando usuário admin...');
  const adminUser = await prisma.portalUser.create({
    data: {
      email: 'admin@checkinexpress.com',
      password: '$2b$10$YourHashedPasswordHere', // Trocar por hash real
      name: 'Administrador CheckIn',
      role: 'admin',
      permissions: ['all'],
      isActive: true,
    },
  });

  // Vincular admin aos hotéis
  console.log('🔗 Vinculando admin aos hotéis...');
  for (const hotel of hotels) {
    await prisma.hotelUser.create({
      data: {
        hotelId: hotel.id,
        userId: adminUser.id,
        role: 'admin',
        permissions: ['all'],
        isActive: true,
      },
    });
  }

  console.log('✅ Seed concluído com sucesso!');
  console.log(`📊 Criados:`);
  console.log(`   - 1 rede de hotéis`);
  console.log(`   - 3 hotéis`);
  console.log(`   - ~90 quartos (30 por hotel)`);
  console.log(`   - 1 usuário admin`);
}

main()
  .catch((e) => {
    console.error('❌ Erro durante seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
