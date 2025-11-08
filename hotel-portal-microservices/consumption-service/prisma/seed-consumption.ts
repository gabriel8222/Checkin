import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedConsumption() {
  console.log('🌱 Seeding consumption-service database...');

  try {
    // 1. Criar categoria de teste
    console.log('📦 Criando categoria de teste...');
    let category = await prisma.category.findFirst({ where: { name: 'Bebidas' } });
    
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: 'Bebidas',
          displayName: 'Bebidas',
          description: 'Bebidas e refrigerantes',
          isActive: true,
        },
      });
      console.log('✅ Categoria criada:', category.id);
    } else {
      console.log('ℹ️ Categoria já existe:', category.id);
    }

    // 2. Criar item de menu de teste
    console.log('🍽️ Criando item de menu...');
    let item = await prisma.item.findFirst({ where: { name: 'Coca-Cola 350ml' } });
    
    if (!item) {
      item = await prisma.item.create({
        data: {
          name: 'Coca-Cola 350ml',
          description: 'Refrigerante Coca-Cola lata 350ml',
          categoryId: category.id,
          unitPrice: 4.50,
          isActive: true,
        },
      });
      console.log('✅ Item criado:', item.id);
    } else {
      console.log('ℹ️ Item já existe:', item.id);
    }

    console.log('\n✅ Seed concluído!');
    console.log('\n📋 IDs para usar no frontend:');
    console.log(`   - Category ID: ${category.id}`);
    console.log(`   - Item ID: ${item.id}`);
    console.log('\n⚠️ IMPORTANTE: Você ainda precisa de:');
    console.log(`   - Hotel ID válido (criar no hotel-management-service)`);
    console.log(`   - Booking ID válido (criar no booking-service)`);
    console.log(`   - Guest ID válido (criar no guest-service)`);

  } catch (error) {
    console.error('❌ Erro ao fazer seed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedConsumption()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

