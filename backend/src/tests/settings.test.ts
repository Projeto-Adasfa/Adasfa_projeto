import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createUser, loginAs } from './helpers';
import { prisma } from './setup';

describe('settings', () => {
  it('público consulta settings', async () => {
    const res = await request(app).get('/api/v1/public-settings');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('pixKey');
    expect(res.body.data).toHaveProperty('ngoWhatsapp');
  });

  it('admin atualiza pix e whatsapp', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');

    const res = await request(app)
      .patch('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        pixKey: 'chave@pix.example',
        pixBeneficiary: 'ONG ADAFA',
        ngoWhatsapp: '71988887777',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.pixKey).toBe('chave@pix.example');
    expect(res.body.data.ngoWhatsapp).toBe('+5571988887777');
    const audit = await prisma.auditLog.findFirst({ where: { action: 'settings.updated' } });
    expect(audit?.actorUserId).toBeTruthy();
    expect(audit?.details).toEqual({ changedFields: ['ngoWhatsapp', 'pixKey', 'pixBeneficiary'] });
    expect(JSON.stringify(audit?.details)).not.toContain('chave@pix.example');
    expect(JSON.stringify(audit?.details)).not.toContain('+5571988887777');
  });

  it('audita mudanças de papel sem gravar senha', async () => {
    const admin = await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const user = await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });

    const res = await request(app)
      .patch(`/api/v1/admin/users/${user.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'admin', password: 'SecretNewPass123!' });
    expect(res.status).toBe(200);

    const audit = await prisma.auditLog.findFirst({ where: { action: 'user.permissions_changed' } });
    expect(audit?.actorUserId).toBe(admin.id);
    expect(audit?.details).toEqual({ role: { from: 'voluntario', to: 'admin' } });
    expect(JSON.stringify(audit?.details)).not.toContain('SecretNewPass123!');
  });
});
