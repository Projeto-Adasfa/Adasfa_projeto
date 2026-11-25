import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createAnimal, createUser, loginAs } from './helpers';
import { prisma } from './setup';

async function createPendingRequest(animalId: string) {
  return prisma.adoptionRequest.create({
    data: {
      animalId,
      applicantName: 'Maria',
      applicantWhatsapp: '+5571999998888',
      applicantEmail: 'maria@example.com',
      city: 'Salvador',
      neighborhood: 'Centro',
      housingType: 'apartment',
      hasOtherPets: false,
      agreedToTerms: true,
      status: 'pending',
    },
  });
}

describe('adoptions flows', () => {
  it('aprova solicitação válida e cria histórico', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    const requestRow = await createPendingRequest(animal.id);

    const res = await request(app)
      .post(`/api/v1/admin/adoption-requests/${requestRow.id}/approve`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.request.status).toBe('approved');

    const refreshed = await prisma.animal.findUnique({ where: { id: animal.id } });
    expect(refreshed?.status).toBe('adopted');
    expect(await prisma.adoption.count({ where: { animalId: animal.id } })).toBe(1);
    const audit = await prisma.auditLog.findFirst({ where: { entityId: requestRow.id } });
    expect(audit?.actorUserId).toBeTruthy();
    expect(audit?.action).toBe('adoption_request.approved');
    expect(audit?.details).toEqual({ animalId: animal.id });
  });

  it('aprova duas solicitações simultâneas: apenas uma adoção', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    const r1 = await createPendingRequest(animal.id);
    const r2 = await createPendingRequest(animal.id);

    const [a, b] = await Promise.all([
      request(app)
        .post(`/api/v1/admin/adoption-requests/${r1.id}/approve`)
        .set('Authorization', `Bearer ${token}`),
      request(app)
        .post(`/api/v1/admin/adoption-requests/${r2.id}/approve`)
        .set('Authorization', `Bearer ${token}`),
    ]);

    const statuses = [a.status, b.status].sort();
    expect(statuses).toEqual([200, 409]);
    expect(await prisma.adoption.count({ where: { animalId: animal.id } })).toBe(1);
    expect(await prisma.adoptionRequest.count({ where: { animalId: animal.id, status: 'pending' } })).toBe(0);
  });

  it('serializa aprovação e adoção manual concorrentes', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    const requestRow = await createPendingRequest(animal.id);

    const [approval, manual] = await Promise.all([
      request(app).post(`/api/v1/admin/adoption-requests/${requestRow.id}/approve`).set('Authorization', `Bearer ${token}`),
      request(app).post(`/api/v1/admin/animals/${animal.id}/mark-adopted`).set('Authorization', `Bearer ${token}`).send({ notes: 'Adoção presencial' }),
    ]);

    expect([approval.status, manual.status].filter((status) => status === 409)).toHaveLength(1);
    expect([approval.status, manual.status].filter((status) => status === 200 || status === 201)).toHaveLength(1);
    expect(await prisma.adoption.count({ where: { animalId: animal.id } })).toBe(1);
    expect(await prisma.adoptionRequest.count({ where: { animalId: animal.id, status: 'pending' } })).toBe(0);
  });

  it('rejeita solicitação sem alterar animal', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    const requestRow = await createPendingRequest(animal.id);

    const res = await request(app)
      .post(`/api/v1/admin/adoption-requests/${requestRow.id}/reject`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('rejected');
    expect(await prisma.auditLog.count({ where: { action: 'adoption_request.rejected', entityId: requestRow.id } })).toBe(1);
    const refreshed = await prisma.animal.findUnique({ where: { id: animal.id } });
    expect(refreshed?.status).toBe('available');
  });

  it('registra adoção manual com request nulo', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    await createPendingRequest(animal.id);

    const res = await request(app)
      .post(`/api/v1/admin/animals/${animal.id}/mark-adopted`)
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: 'Adoção presencial' });

    expect(res.status).toBe(201);
    expect(res.body.data.adoption.adoptionRequestId).toBeNull();
    expect(await prisma.adoptionRequest.count({ where: { animalId: animal.id, status: 'pending' } })).toBe(
      0,
    );
  });
});
