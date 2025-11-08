const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Sincronizando IDs de usuários entre serviços...\n');

  // 1. Buscar TODOS os usuários do auth-service (portal_users na base do hotel-management)
  console.log('📋 Buscando usuários do auth-service...');
  
  // Para descobrir o ID correto, vamos listar todos os usuários
  const allUsers = await prisma.portalUser.findMany({
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  console.log('\n✅ Usuários encontrados no hotel-management-service:');
  allUsers.forEach(user => {
    console.log(`   - ${user.email} (ID: ${user.id}) - ${user.name}`);
  });

  console.log('\n🔍 Agora vamos sincronizar com o auth-service...');
  console.log('⚠️  ATENÇÃO: Faça login no frontend com admin@hotel.com / admin123');
  console.log('⚠️  Depois, copie o token JWT dos logs do navegador e cole aqui.\n');
  console.log('Para obter o token JWT:');
  console.log('1. Abra o DevTools (F12) no navegador');
  console.log('2. Vá para a aba "Console"');
  console.log('3. Procure por "accessToken extraído"');
  console.log('4. Copie o token que aparece depois dessa mensagem\n');

  // Hotel padrão
  const defaultHotelCnpj = '12.345.678/0001-90';
  const hotel = await prisma.hotel.findUnique({
    where: { cnpj: defaultHotelCnpj },
  });

  if (!hotel) {
    console.log('❌ Hotel padrão não encontrado!');
    return;
  }

  console.log(`✅ Hotel encontrado: ${hotel.name} (ID: ${hotel.id})\n`);
  console.log('⏳ Aguardando token JWT...\n');
  console.log('💡 INSTRUÇÕES:');
  console.log('   1. Faça login no frontend: http://localhost:3001');
  console.log('   2. Use: admin@hotel.com / admin123');
  console.log('   3. Abra o DevTools (F12) e vá para Console');
  console.log('   4. Copie o "accessToken extraído"');
  console.log('   5. Execute: node sync-user-id-with-token.js SEU_TOKEN_AQUI');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });




