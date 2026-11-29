import { PrismaClient, UserRole, ProjectStatus, ZoneStatus, TeamStatus, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Clean Start Initialization...');

  // 1. Create the 'Serious' Owner
  const owner = await prisma.user.upsert({
    where: { email: 'zahradnik@centrix.cz' },
    update: {},
    create: {
      email: 'zahradnik@centrix.cz',
      password: process.env.SEED_OWNER_PASSWORD ?? 'change-me', // TODO: hash passwords before real use
      role: UserRole.OWNER,
    },
  });
  console.log(`✅ Owner created: ${owner.email}`);

  // 2. Create foundational System Companies
  const companies = [
    { name: 'Centrix Core', specialization: 'Management', pin: '000000', color: '#22d3ee' },
    { name: 'Elektro Template', specialization: 'Elektroinstalace', pin: '111111', color: '#fbbf24' },
    { name: 'Civil Template', specialization: 'Pozemní stavitelství', pin: '222222', color: '#10b981' },
  ];

  for (const c of companies) {
    await prisma.company.upsert({
      where: { pin: c.pin },
      update: {},
      create: c,
    });
  }
  console.log('✅ Base Company categories seeded');

  console.log('🚀 Centrix Synapse is ready for operation.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
