import { prisma } from '../../lib/prisma';
import { hashPassword } from '../../lib/password';
import { conflict, notFound } from '../../lib/errors';
import type { CreateUserInput, UpdateUserInput } from './schemas';
import { recordAudit } from '../../lib/audit';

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

export async function createUser(actorUserId: string, input: CreateUserInput) {
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { email: input.email } });
    if (existing) throw conflict('E-mail já cadastrado.');
    const user = await tx.user.create({
      data: { name: input.name, email: input.email, passwordHash, role: input.role },
    });
    await recordAudit(tx, {
      actorUserId,
      action: 'user.created',
      entity: 'user',
      entityId: user.id,
      details: { role: user.role },
    });
    return user;
  });

  return toPublicUser(user);
}

export async function updateUser(actorUserId: string, id: string, input: UpdateUserInput) {
  const passwordHash = input.password ? await hashPassword(input.password) : undefined;
  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id } });
    if (!user) throw notFound('Usuário não encontrado.');
    if (input.email && input.email !== user.email) {
      const emailTaken = await tx.user.findUnique({ where: { email: input.email } });
      if (emailTaken) throw conflict('E-mail já cadastrado.');
    }

    const updated = await tx.user.update({
      where: { id },
      data: {
        name: input.name,
        email: input.email,
        role: input.role,
        isActive: input.isActive,
        ...(passwordHash
          ? { passwordHash, tokenVersion: { increment: 1 } }
          : {}),
      },
    });

    const permissionChanges = {
      ...(input.role !== undefined && input.role !== user.role ? { role: { from: user.role, to: input.role } } : {}),
      ...(input.isActive !== undefined && input.isActive !== user.isActive ? { isActive: { from: user.isActive, to: input.isActive } } : {}),
    };
    if (Object.keys(permissionChanges).length) {
      await recordAudit(tx, {
        actorUserId,
        action: 'user.permissions_changed',
        entity: 'user',
        entityId: user.id,
        details: permissionChanges,
      });
    }
    return updated;
  });

  return toPublicUser(updated);
}
