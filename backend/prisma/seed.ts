import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { config as loadDotenv } from 'dotenv';

loadDotenv();
const prisma = new PrismaClient();

async function main() {
  const name = process.env.SEED_ADMIN_NAME ?? 'Administrador';
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const isProduction = process.env.NODE_ENV === 'production';
  if (!password || password.length < (isProduction ? 16 : 8)) {
    throw new Error(`SEED_ADMIN_PASSWORD must be set with at least ${isProduction ? 16 : 8} characters.`);
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  await prisma.user.upsert({
    where: { email },
    update: { name, role: 'admin', isActive: true },
    create: { name, email, passwordHash, role: 'admin', isActive: true },
  });
  console.log('Administrador inicial criado ou atualizado.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
