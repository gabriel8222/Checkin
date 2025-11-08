import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hotel.com' },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@hotel.com',
      password: adminPassword,
      roles: ['admin', 'user'],
    },
  });

  console.log('✅ Admin user created:', { id: admin.id, email: admin.email });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@hotel.com' },
    update: {},
    create: {
      name: 'Test User',
      email: 'user@hotel.com',
      password: userPassword,
      roles: ['user'],
    },
  });

  console.log('✅ Test user created:', { id: user.id, email: user.email });

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 12);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@hotel.com' },
    update: {},
    create: {
      name: 'Hotel Manager',
      email: 'manager@hotel.com',
      password: managerPassword,
      roles: ['manager', 'user'],
    },
  });

  console.log('✅ Manager user created:', { id: manager.id, email: manager.email });

  console.log('🎉 Seed completed successfully!');
  console.log('\n📋 Default users created:');
  console.log('Admin: admin@hotel.com / admin123');
  console.log('Manager: manager@hotel.com / manager123');
  console.log('User: user@hotel.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
