import request from 'supertest';
import { createApp } from '../app';
import { prisma } from './setup';
import { hashPassword } from '../lib/password';

export const app = createApp();

export async function createUser(params: {
  email: string;
  password: string;
  role: 'admin' | 'voluntario';
  name?: string;
  isActive?: boolean;
}) {
  return prisma.user.create({
    data: {
      name: params.name ?? 'User',
      email: params.email.toLowerCase(),
      passwordHash: await hashPassword(params.password),
      role: params.role,
      isActive: params.isActive ?? true,
    },
  });
}

export async function loginAs(email: string, password: string) {
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  return res.body.data.accessToken as string;
}

export async function createAnimal(data: Partial<{
  name: string;
  species: 'dog' | 'cat';
  sex: 'male' | 'female';
  size: 'P' | 'M' | 'G';
  ageDescription: string;
  description: string;
  status: 'available' | 'adopted' | 'treatment';
}> = {}) {
  return prisma.animal.create({
    data: {
      name: data.name ?? 'Rex',
      species: data.species ?? 'dog',
      sex: data.sex ?? 'female',
      size: data.size ?? 'M',
      ageDescription: data.ageDescription ?? '2 anos',
      description: data.description ?? 'Amigável',
      status: data.status ?? 'available',
    },
  });
}
