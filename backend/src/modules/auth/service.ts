import { prisma } from '../../lib/prisma';
import { verifyPassword } from '../../lib/password';
import { signAccessToken } from '../../lib/jwt';
import { unauthorized } from '../../lib/errors';
import type { LoginInput } from './schemas';

function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'voluntario';
  tokenVersion: number;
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

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive) {
    throw unauthorized('Credenciais inválidas.');
  }

  const valid = await verifyPassword(user.passwordHash, input.password);
  if (!valid) {
    throw unauthorized('Credenciais inválidas.');
  }

  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email,
    tokenVersion: user.tokenVersion,
  });

  return {
    accessToken,
    user: toPublicUser(user),
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) {
    throw unauthorized('Conta inativa ou inexistente.');
  }
  return toPublicUser(user);
}
