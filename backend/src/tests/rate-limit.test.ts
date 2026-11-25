import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from './helpers';
import { loginRateLimit } from '../middlewares/rate-limit';

describe('limite de requisições atrás de proxy', () => {
  it('usa o IP encaminhado pelo proxy confiável para limitar login', async () => {
    const forwardedIp = '198.51.100.23';
    loginRateLimit.resetKey(forwardedIp);
    expect(app.get('trust proxy')).toBe(1);

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', forwardedIp)
        .send({ email: 'nobody@example.com', password: 'wrong-password' });
      expect(response.status).toBe(401);
    }

    const limited = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', forwardedIp)
      .send({ email: 'nobody@example.com', password: 'wrong-password' });
    expect(limited.status).toBe(429);
    loginRateLimit.resetKey(forwardedIp);
  });
});
