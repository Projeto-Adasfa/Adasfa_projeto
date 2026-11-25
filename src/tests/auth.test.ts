import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createUser } from './helpers';

describe('auth', () => {
  it('login com credenciais inválidas retorna 401', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('login válido retorna token', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'Password123!' });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('conta inativa não autentica', async () => {
    await createUser({
      email: 'inactive@test.com',
      password: 'Password123!',
      role: 'admin',
      isActive: false,
    });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'inactive@test.com', password: 'Password123!' });
    expect(res.status).toBe(401);
  });
});
