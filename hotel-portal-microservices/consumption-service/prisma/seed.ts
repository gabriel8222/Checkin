import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting consumption service seed...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'food' },
      update: {},
      create: {
        name: 'food',
        displayName: 'Alimentação',
        description: 'Itens de alimentação e refeições',
        icon: '🍽️',
        color: '#FF6B6B',
        sortOrder: 1,
      },
    }),
    prisma.category.upsert({
      where: { name: 'beverage' },
      update: {},
      create: {
        name: 'beverage',
        displayName: 'Bebidas',
        description: 'Bebidas e líquidos',
        icon: '🥤',
        color: '#4ECDC4',
        sortOrder: 2,
      },
    }),
    prisma.category.upsert({
      where: { name: 'service' },
      update: {},
      create: {
        name: 'service',
        displayName: 'Serviços',
        description: 'Serviços diversos do hotel',
        icon: '🛎️',
        color: '#45B7D1',
        sortOrder: 3,
      },
    }),
    prisma.category.upsert({
      where: { name: 'laundry' },
      update: {},
      create: {
        name: 'laundry',
        displayName: 'Lavanderia',
        description: 'Serviços de lavanderia',
        icon: '👕',
        color: '#96CEB4',
        sortOrder: 4,
      },
    }),
    prisma.category.upsert({
      where: { name: 'minibar' },
      update: {},
      create: {
        name: 'minibar',
        displayName: 'Minibar',
        description: 'Itens do minibar',
        icon: '🍺',
        color: '#FFEAA7',
        sortOrder: 5,
      },
    }),
  ]);

  console.log('✅ Categories created:', categories.map(c => c.name));

  // Create items
  const items = await Promise.all([
    // Food items
    prisma.item.upsert({
      where: { id: 'item-1' },
      update: {},
      create: {
        id: 'item-1',
        categoryId: categories[0].id, // food
        name: 'Hambúrguer Artesanal',
        description: 'Hambúrguer com carne artesanal, queijo, alface, tomate e molho especial',
        unitPrice: 35.00,
        unit: 'unidade',
        sortOrder: 1,
        metadata: {
          ingredients: ['carne', 'queijo', 'alface', 'tomate', 'molho'],
          allergens: ['gluten', 'lactose'],
          preparationTime: '15-20 minutos',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-2' },
      update: {},
      create: {
        id: 'item-2',
        categoryId: categories[0].id, // food
        name: 'Pizza Margherita',
        description: 'Pizza com molho de tomate, mussarela e manjericão',
        unitPrice: 45.00,
        unit: 'unidade',
        sortOrder: 2,
        metadata: {
          ingredients: ['massa', 'molho de tomate', 'mussarela', 'manjericão'],
          allergens: ['gluten', 'lactose'],
          preparationTime: '20-25 minutos',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-3' },
      update: {},
      create: {
        id: 'item-3',
        categoryId: categories[0].id, // food
        name: 'Salada Caesar',
        description: 'Salada com alface, croutons, queijo parmesão e molho caesar',
        unitPrice: 25.00,
        unit: 'unidade',
        sortOrder: 3,
        metadata: {
          ingredients: ['alface', 'croutons', 'parmesão', 'molho caesar'],
          allergens: ['gluten', 'lactose'],
          preparationTime: '10-15 minutos',
        },
      },
    }),

    // Beverage items
    prisma.item.upsert({
      where: { id: 'item-4' },
      update: {},
      create: {
        id: 'item-4',
        categoryId: categories[1].id, // beverage
        name: 'Coca-Cola',
        description: 'Refrigerante Coca-Cola 350ml',
        unitPrice: 8.50,
        unit: 'unidade',
        sortOrder: 1,
        metadata: {
          volume: '350ml',
          temperature: 'gelada',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-5' },
      update: {},
      create: {
        id: 'item-5',
        categoryId: categories[1].id, // beverage
        name: 'Suco de Laranja',
        description: 'Suco natural de laranja 300ml',
        unitPrice: 12.00,
        unit: 'unidade',
        sortOrder: 2,
        metadata: {
          volume: '300ml',
          type: 'natural',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-6' },
      update: {},
      create: {
        id: 'item-6',
        categoryId: categories[1].id, // beverage
        name: 'Café Expresso',
        description: 'Café expresso italiano',
        unitPrice: 6.00,
        unit: 'unidade',
        sortOrder: 3,
        metadata: {
          volume: '50ml',
          type: 'expresso',
        },
      },
    }),

    // Service items
    prisma.item.upsert({
      where: { id: 'item-7' },
      update: {},
      create: {
        id: 'item-7',
        categoryId: categories[2].id, // service
        name: 'Massagem Relaxante',
        description: 'Massagem relaxante de 60 minutos',
        unitPrice: 150.00,
        unit: 'sessão',
        sortOrder: 1,
        metadata: {
          duration: '60 minutos',
          type: 'relaxante',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-8' },
      update: {},
      create: {
        id: 'item-8',
        categoryId: categories[2].id, // service
        name: 'Limpeza de Quarto Extra',
        description: 'Limpeza adicional do quarto',
        unitPrice: 30.00,
        unit: 'serviço',
        sortOrder: 2,
        metadata: {
          duration: '30 minutos',
          type: 'limpeza',
        },
      },
    }),

    // Laundry items
    prisma.item.upsert({
      where: { id: 'item-9' },
      update: {},
      create: {
        id: 'item-9',
        categoryId: categories[3].id, // laundry
        name: 'Lavagem de Camisa',
        description: 'Lavagem e passagem de camisa',
        unitPrice: 25.00,
        unit: 'peça',
        sortOrder: 1,
        metadata: {
          type: 'camisa',
          service: 'lavagem e passagem',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-10' },
      update: {},
      create: {
        id: 'item-10',
        categoryId: categories[3].id, // laundry
        name: 'Lavagem de Calça',
        description: 'Lavagem e passagem de calça',
        unitPrice: 30.00,
        unit: 'peça',
        sortOrder: 2,
        metadata: {
          type: 'calça',
          service: 'lavagem e passagem',
        },
      },
    }),

    // Minibar items
    prisma.item.upsert({
      where: { id: 'item-11' },
      update: {},
      create: {
        id: 'item-11',
        categoryId: categories[4].id, // minibar
        name: 'Cerveja Heineken',
        description: 'Cerveja Heineken 350ml',
        unitPrice: 12.00,
        unit: 'unidade',
        sortOrder: 1,
        metadata: {
          volume: '350ml',
          alcohol: '5%',
          temperature: 'gelada',
        },
      },
    }),
    prisma.item.upsert({
      where: { id: 'item-12' },
      update: {},
      create: {
        id: 'item-12',
        categoryId: categories[4].id, // minibar
        name: 'Água Mineral',
        description: 'Água mineral 500ml',
        unitPrice: 5.00,
        unit: 'unidade',
        sortOrder: 2,
        metadata: {
          volume: '500ml',
          type: 'mineral',
        },
      },
    }),
  ]);

  console.log('✅ Items created:', items.map(i => ({ name: i.name, category: i.categoryId })));

  // Create consumption templates
  const templates = await Promise.all([
    prisma.consumptionTemplate.upsert({
      where: { id: 'template-1' },
      update: {},
      create: {
        id: 'template-1',
        name: 'Hambúrguer + Coca-Cola',
        description: 'Combo popular: Hambúrguer artesanal com Coca-Cola',
        categoryId: categories[0].id, // food
        itemId: items[0].id, // Hambúrguer
        quantity: 1,
        unitPrice: 35.00,
        isDefault: true,
        sortOrder: 1,
      },
    }),
    prisma.consumptionTemplate.upsert({
      where: { id: 'template-2' },
      update: {},
      create: {
        id: 'template-2',
        name: 'Pizza + Suco',
        description: 'Combo italiano: Pizza Margherita com suco de laranja',
        categoryId: categories[0].id, // food
        itemId: items[1].id, // Pizza
        quantity: 1,
        unitPrice: 45.00,
        isDefault: true,
        sortOrder: 2,
      },
    }),
    prisma.consumptionTemplate.upsert({
      where: { id: 'template-3' },
      update: {},
      create: {
        id: 'template-3',
        name: 'Café da Manhã',
        description: 'Café expresso com salada caesar',
        categoryId: categories[1].id, // beverage
        itemId: items[5].id, // Café
        quantity: 1,
        unitPrice: 6.00,
        isDefault: true,
        sortOrder: 3,
      },
    }),
  ]);

  console.log('✅ Consumption templates created:', templates.map(t => t.name));

  // Create sample booking for testing
  const sampleBooking = await prisma.booking.upsert({
    where: { id: 'booking-sample-1' },
    update: {},
    create: {
      id: 'booking-sample-1',
      hotelId: 'hotel-sample-1',
      roomId: 'room-101',
      guestId: 'guest-sample-1',
      checkIn: new Date('2025-01-15T14:00:00Z'),
      checkOut: new Date('2025-01-18T12:00:00Z'),
      adults: 2,
      children: 0,
      status: 'checked-in',
      totalAmount: 0.00,
      notes: 'Reserva de exemplo para testes de consumo',
    },
  });

  console.log('✅ Sample booking created:', { id: sampleBooking.id, status: sampleBooking.status });

  // Create sample consumptions
  const sampleConsumptions = await Promise.all([
    prisma.consumption.upsert({
      where: { id: 'consumption-1' },
      update: {},
      create: {
        id: 'consumption-1',
        bookingId: sampleBooking.id,
        hotelId: 'hotel-sample-1',
        guestId: 'guest-sample-1',
        categoryId: categories[0].id, // food
        itemId: items[0].id, // Hambúrguer
        description: 'Hambúrguer Artesanal',
        quantity: 1,
        unitPrice: 35.00,
        totalPrice: 35.00,
        status: 'CONFIRMED',
        consumedAt: new Date('2025-01-15T19:30:00Z'),
        registeredBy: 'system',
        notes: 'Consumo de exemplo - jantar',
      },
    }),
    prisma.consumption.upsert({
      where: { id: 'consumption-2' },
      update: {},
      create: {
        id: 'consumption-2',
        bookingId: sampleBooking.id,
        hotelId: 'hotel-sample-1',
        guestId: 'guest-sample-1',
        categoryId: categories[1].id, // beverage
        itemId: items[3].id, // Coca-Cola
        description: 'Coca-Cola 350ml',
        quantity: 2,
        unitPrice: 8.50,
        totalPrice: 17.00,
        status: 'CONFIRMED',
        consumedAt: new Date('2025-01-15T19:30:00Z'),
        registeredBy: 'system',
        notes: 'Consumo de exemplo - bebida',
      },
    }),
    prisma.consumption.upsert({
      where: { id: 'consumption-3' },
      update: {},
      create: {
        id: 'consumption-3',
        bookingId: sampleBooking.id,
        hotelId: 'hotel-sample-1',
        guestId: 'guest-sample-1',
        categoryId: categories[3].id, // laundry
        itemId: items[8].id, // Lavagem de Camisa
        description: 'Lavagem de Camisa',
        quantity: 1,
        unitPrice: 25.00,
        totalPrice: 25.00,
        status: 'PENDING',
        consumedAt: new Date('2025-01-16T10:00:00Z'),
        registeredBy: 'system',
        notes: 'Consumo de exemplo - lavanderia',
      },
    }),
  ]);

  console.log('✅ Sample consumptions created:', sampleConsumptions.map(c => ({ 
    description: c.description, 
    totalPrice: c.totalPrice,
    status: c.status 
  })));

  console.log('🎉 Consumption service seed completed successfully!');
  console.log('\n📋 Sample data created:');
  console.log(`Categories: ${categories.length} categories`);
  console.log(`Items: ${items.length} items`);
  console.log(`Templates: ${templates.length} templates`);
  console.log(`Sample Booking: ${sampleBooking.id} (${sampleBooking.status})`);
  console.log(`Sample Consumptions: ${sampleConsumptions.length} consumptions`);
  console.log('\n🔧 Sample data includes:');
  console.log('- Food items: Hambúrguer, Pizza, Salada');
  console.log('- Beverage items: Coca-Cola, Suco, Café');
  console.log('- Service items: Massagem, Limpeza');
  console.log('- Laundry items: Camisa, Calça');
  console.log('- Minibar items: Cerveja, Água');
  console.log('- Consumption templates for quick ordering');
  console.log('- Sample booking with consumptions');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
