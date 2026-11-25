import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createAnimal, createUser, loginAs } from './helpers';
import { prisma } from './setup';

describe('dashboard', () => {
  it('retorna contagens consistentes', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');

    await createAnimal({ status: 'available' });
    await createAnimal({ status: 'available' });
    await createAnimal({ status: 'adopted' });
    await createAnimal({ status: 'treatment' });

    const animal = await createAnimal({ status: 'available' });
    await prisma.adoptionRequest.create({
      data: {
        animalId: animal.id,
        applicantName: 'A',
        applicantWhatsapp: '+5571999998888',
        applicantEmail: 'a@example.com',
        city: 'Salvador',
        neighborhood: 'Centro',
        housingType: 'house',
        hasOtherPets: false,
        agreedToTerms: true,
        status: 'pending',
      },
    });

    const res = await request(app)
      .get('/api/v1/admin/dashboard/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.availableAnimals).toBe(3);
    expect(res.body.data.adoptedAnimals).toBe(1);
    expect(res.body.data.animalsInTreatment).toBe(1);
    expect(res.body.data.pendingRequests).toBe(1);
  });
});
