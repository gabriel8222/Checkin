const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Sincronizando ID do usuário com token JWT...\n');

  // Obter token dos argumentos
  const token = process.argv[2];

  if (!token) {
    console.log('❌ Token JWT não fornecido!');
    console.log('\n📋 USO:');
    console.log('   node sync-user-id-with-token.js SEU_TOKEN_AQUI\n');
    console.log('💡 COMO OBTER O TOKEN:');
    console.log('   1. Faça login no frontend: http://localhost:3001');
    console.log('   2. Use: admin@hotel.com / admin123');
    console.log('   3. Abra o DevTools (F12) e vá para Console');
    console.log('   4. Copie o "accessToken extraído"');
    console.log('   5. Execute este script com o token\n');
    return;
  }

  // Decodificar token (sem verificar assinatura)
  let decoded;
  try {
    decoded = jwt.decode(token);
    if (!decoded) {
      throw new Error('Token inválido');
    }
  } catch (error) {
    console.log('❌ Erro ao decodificar token:', error.message);
    return;
  }

  console.log('✅ Token decodificado:');
  console.log(`   User ID (sub): ${decoded.sub}`);
  console.log(`   Email: ${decoded.email}`);
  console.log(`   Name: ${decoded.name}`);
  console.log(`   Roles: ${decoded.roles?.join(', ')}\n`);

  const authServiceUserId = decoded.sub;
  const adminEmail = decoded.email || 'admin@hotel.com';

  // Buscar hotel padrão
  const defaultHotelCnpj = '12.345.678/0001-90';
  const hotel = await prisma.hotel.findUnique({
    where: { cnpj: defaultHotelCnpj },
  });

  if (!hotel) {
    console.log('❌ Hotel padrão não encontrado!');
    return;
  }

  console.log(`✅ Hotel encontrado: ${hotel.name} (ID: ${hotel.id})\n`);

  // Buscar usuário atual
  let portalUser = await prisma.portalUser.findUnique({
    where: { email: adminEmail },
  });

  if (!portalUser) {
    console.log(`❌ Usuário ${adminEmail} não encontrado no banco!`);
    return;
  }

  console.log(`🔍 Usuário encontrado no banco:`);
  console.log(`   ID atual: ${portalUser.id}`);
  console.log(`   Email: ${portalUser.email}`);
  console.log(`   Nome: ${portalUser.name}\n`);

  if (portalUser.id === authServiceUserId) {
    console.log('✅ ID já está correto! Nenhuma ação necessária.');
    
    // Verificar associação com hotel
    const hotelUser = await prisma.hotelUser.findUnique({
      where: {
        hotelId_userId: {
          hotelId: hotel.id,
          userId: portalUser.id,
        },
      },
    });

    if (hotelUser) {
      console.log('✅ Usuário já está associado ao hotel!');
    } else {
      console.log('⚠️  Usuário não está associado ao hotel. Associando...');
      await prisma.hotelUser.create({
        data: {
          hotelId: hotel.id,
          userId: portalUser.id,
          role: 'admin',
          permissions: ['admin'],
          isActive: true,
        },
      });
      console.log('✅ Usuário associado ao hotel!');
    }
  } else {
    console.log('🔄 Sincronizando ID...');
    
    // Verificar se já existe usuário com o ID do auth-service
    const existingUserWithAuthId = await prisma.portalUser.findUnique({
      where: { id: authServiceUserId },
    });

    if (existingUserWithAuthId && existingUserWithAuthId.email !== adminEmail) {
      console.log(`⚠️  Já existe outro usuário com o ID ${authServiceUserId}:`);
      console.log(`   Email: ${existingUserWithAuthId.email}`);
      console.log(`   Nome: ${existingUserWithAuthId.name}`);
      console.log('\n❌ Não é possível sincronizar! Conflito de IDs.');
      return;
    }

    // Atualizar ID do usuário
    // Primeiro, remover associações antigas
    await prisma.hotelUser.deleteMany({
      where: { userId: portalUser.id },
    });

    // Atualizar o ID
    await prisma.portalUser.update({
      where: { email: adminEmail },
      data: { id: authServiceUserId },
    });

    console.log('✅ ID atualizado com sucesso!');

    // Recriar associação com hotel
    await prisma.hotelUser.create({
      data: {
        hotelId: hotel.id,
        userId: authServiceUserId,
        role: 'admin',
        permissions: ['admin'],
        isActive: true,
      },
    });

    console.log('✅ Usuário associado ao hotel!\n');
  }

  console.log('🎉 Sincronização concluída!');
  console.log(`👤 Usuário: ${decoded.name} (${decoded.email})`);
  console.log(`🆔 ID: ${authServiceUserId}`);
  console.log(`🏨 Hotel: ${hotel.name}`);
  console.log(`\n✅ Agora você pode usar o dashboard sem erros 404!`);
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });




