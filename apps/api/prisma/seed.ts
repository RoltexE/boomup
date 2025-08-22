import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create market
  const market = await prisma.market.upsert({
    where: { symbol: 'BTCUSDT' },
    update: {},
    create: {
      symbol: 'BTCUSDT',
    },
  });

  // Create demo user
  const hashedPassword = await bcrypt.hash('password', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      hash: hashedPassword,
      balance: 1000,
    },
  });

  console.log({ market, user });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
