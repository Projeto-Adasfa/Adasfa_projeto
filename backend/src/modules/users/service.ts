import { prisma } from '../../lib/prisma';
import { hashPassword } from '../../lib/password';
import { conflict, notFound } from '../../lib/errors';
import type { CreateUserInput, UpdateUserInput } from './schemas';

function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'voluntario';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function listUsers() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  return users.map(toPublicUser);
}

export async function createUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw conflict('E-mail já cadastrado.');
  }

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      role: input.role,
    },
  });

  return toPublicUser(user);
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw notFound('Usuário não encontrado.');
  }

  if (input.email && input.email !== user.email) {
    const emailTaken = await prisma.user.findUnique({ where: { email: input.email } });
    if (emailTaken) {
      throw conflict('E-mail já cadastrado.');
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      isActive: input.isActive,
      ...(input.password
        ? { passwordHash: await hashPassword(input.password), tokenVersion: { increment: 1 } }
        : {}),
    },
  });

  return toPublicUser(updated);
}
