import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createAnimal, createUser, loginAs } from './helpers';
import { prisma } from './setup';

const validPayload = (animalId: string) => ({
  animalId,
  applicantName: 'Maria Silva',
  applicantWhatsapp: '71999998888',
  applicantEmail: 'maria@example.com',
  city: 'Salvador',
  neighborhood: 'Centro',
  housingType: 'apartment' as const,
  hasOtherPets: true,
  agreedToTerms: true as const,
});

describe('adoption-requests', () => {
  it('sem aceitar termos retorna erro e nada é criado', async () => {
    const animal = await createAnimal();
    const res = await request(app)
      .post('/api/v1/adoption-requests')
      .send({ ...validPayload(animal.id), agreedToTerms: false });
    expect(res.status).toBe(400);
    expect(await prisma.adoptionRequest.count()).toBe(0);
  });

  it('animal já adotado retorna 409', async () => {
    const animal = await createAnimal({ status: 'adopted' });
    const res = await request(app).post('/api/v1/adoption-requests').send(validPayload(animal.id));
    expect(res.status).toBe(409);
  });

  it('cria solicitação válida com 201 e whatsappUrl', async () => {
    const animal = await createAnimal({ name: 'Luna' });
    const res = await request(app).post('/api/v1/adoption-requests').send(validPayload(animal.id));
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.whatsappUrl).toContain('https://wa.me/');
    expect(res.body.data.whatsappUrl).toContain(encodeURIComponent('Luna'));
  });

  it('pedido público concorrente com adoção manual não deixa pedido pendente', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();

    const [created, adopted] = await Promise.all([
      request(app).post('/api/v1/adoption-requests').send(validPayload(animal.id)),
      request(app)
        .post(`/api/v1/admin/animals/${animal.id}/mark-adopted`)
        .set('Authorization', `Bearer ${token}`)
        .send({ notes: 'Adoção presencial' }),
    ]);

    expect([created.status, adopted.status].sort()).toMatchObject([201, expect.any(Number)]);
    expect([created.status, adopted.status].every((status) => [201, 409].includes(status))).toBe(true);
    expect(await prisma.adoption.count({ where: { animalId: animal.id } })).toBe(1);
    expect(await prisma.adoptionRequest.count({ where: { animalId: animal.id, status: 'pending' } })).toBe(0);
  });

  it('voluntário não pode aprovar solicitação', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();
    const created = await request(app)
      .post('/api/v1/adoption-requests')
      .send(validPayload(animal.id));

    const res = await request(app)
      .post(`/api/v1/admin/adoption-requests/${created.body.data.id}/approve`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
