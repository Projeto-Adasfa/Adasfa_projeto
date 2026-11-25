import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createUser, loginAs } from './helpers';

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
  });
});
