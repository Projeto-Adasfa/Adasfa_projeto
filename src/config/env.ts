import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

loadDotenv();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('1h'),
  FRONTEND_URL: z.string().url(),
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:3333'),
  UPLOAD_DIR: z.string().default('uploads'),
  SEED_ADMIN_NAME: z.string().default('Administrador'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  SEED_ADMIN_PASSWORD: z.string().min(8).optional(),
  ENABLE_SWAGGER: z
    .string()
    .optional()
    .transform((v) => v !== 'false' && v !== '0'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  if (process.env.NODE_ENV !== 'test') {
    process.exit(1);
  }
}

export const env = (parsed.success
  ? parsed.data
  : {
      NODE_ENV: 'test' as const,
      PORT: 3333,
      DATABASE_URL: process.env.DATABASE_URL ?? '',
      JWT_SECRET: process.env.JWT_SECRET ?? 'test-secret-key-min-16',
      JWT_EXPIRES_IN: '1h',
      FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
      PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL ?? 'http://localhost:3333',
      UPLOAD_DIR: process.env.UPLOAD_DIR ?? 'uploads',
      SEED_ADMIN_NAME: 'Administrador',
      SEED_ADMIN_EMAIL: 'admin@example.com',
      SEED_ADMIN_PASSWORD: undefined,
      ENABLE_SWAGGER: false,
    }) as z.infer<typeof envSchema>;
