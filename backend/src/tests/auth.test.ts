import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createUser, loginAs } from './helpers';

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

  it('senha nova invalida tokens emitidos antes da troca', async () => {
    const user = await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const oldToken = await loginAs('admin@test.com', 'Password123!');

    const changed = await request(app)
      .patch(`/api/v1/admin/users/${user.id}`)
      .set('Authorization', `Bearer ${oldToken}`)
      .send({ password: 'NewPassword123!' });
    expect(changed.status).toBe(200);

    const oldSession = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(oldSession.status).toBe(401);
    const newToken = await loginAs('admin@test.com', 'NewPassword123!');
    expect((await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${newToken}`)).status).toBe(200);
  });

  it('restringe rotas administrativas para visitantes e voluntários', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const volunteer = await loginAs('vol@test.com', 'Password123!');
    const admin = await loginAs('admin@test.com', 'Password123!');
    const paths = ['/api/v1/admin/settings', '/api/v1/admin/adoption-requests', '/api/v1/admin/users'];

    for (const path of paths) {
      expect((await request(app).get(path)).status).toBe(401);
      expect((await request(app).get(path).set('Authorization', `Bearer ${volunteer}`)).status).toBe(403);
      expect((await request(app).get(path).set('Authorization', `Bearer ${admin}`)).status).toBe(200);
    }
  });
});
