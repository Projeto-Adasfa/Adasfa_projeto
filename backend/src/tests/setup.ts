import { beforeAll, afterAll, beforeEach } from 'vitest';
import { execSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret-key-min-16-chars';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:3000';
process.env.PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL ?? 'http://localhost:3333';
process.env.UPLOAD_DIR = process.env.UPLOAD_DIR ?? 'uploads-test';
process.env.ENABLE_SWAGGER = 'false';
process.env.TRUST_PROXY_HOPS = process.env.TRUST_PROXY_HOPS ?? '1';

const testUrl = process.env.DATABASE_URL_TEST;
if (!testUrl) {
  throw new Error('DATABASE_URL_TEST is required; tests never fall back to DATABASE_URL.');
}
const parsedTestUrl = new URL(testUrl);
const testDatabaseName = parsedTestUrl.pathname.slice(1);
if (!/(?:_test)$/.test(testDatabaseName) || !['localhost', '127.0.0.1', '[::1]', 'postgres'].includes(parsedTestUrl.hostname)) {
  throw new Error('Refusing test cleanup: DATABASE_URL_TEST must use a local disposable database ending in _test.');
}

process.env.DATABASE_URL = testUrl;

const prisma = new PrismaClient();

beforeAll(async () => {
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: testUrl },
  });
});

beforeEach(async () => {
  await prisma.auditLog.deleteMany();
  await prisma.adoption.deleteMany();
  await prisma.adoptionRequest.deleteMany();
  await prisma.animal.deleteMany();
  await prisma.user.deleteMany();
  await prisma.ngoSettings.deleteMany();
  await prisma.ngoSettings.create({ data: { ngoWhatsapp: '+5571999999999' } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

export { prisma };
