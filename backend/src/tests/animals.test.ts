import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, createAnimal, createUser, loginAs } from './helpers';
import { prisma } from './setup';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { deleteLocalAsset } from '../modules/media/service';

const validJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAQEBAQEBAVFRUVFRUVFRUVFRUVFRUWFxUVFRUYHSggGBolGxUVITEhJSkrLi4uFx8zODMtNygtLisBCgoKDg0OGxAQGy0lHyUtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLf/AABEIAAEAAQMBIgACEQEDEQH/xAAbAAACAwEBAQAAAAAAAAAAAAAFBgAEBwMCAf/EADcQAAIBAwMCBAMFBQEAAAAAAAECAwAEEQUSITFBBhNRYXEigZGhBxQjQrHB0fAVYnLwM+Hx/8QAGQEAAwEBAQAAAAAAAAAAAAAAAAECAwQF/8QAIhEAAgICAgMBAQEAAAAAAAAAAAECEQMhEjEEQVEiYXEy/9oADAMBAAIRAxEAPwD3+iiigD//2Q==',
  'base64',
);


describe('animals', () => {
  it('filtra cães fêmeas porte M', async () => {
    await createAnimal({ name: 'A', species: 'dog', sex: 'female', size: 'M' });
    await createAnimal({ name: 'B', species: 'dog', sex: 'male', size: 'M' });
    await createAnimal({ name: 'C', species: 'cat', sex: 'female', size: 'M' });
    await createAnimal({ name: 'D', species: 'dog', sex: 'female', size: 'G' });

    const res = await request(app).get(
      '/api/v1/animals?species=dog&sex=female&size=M&status=available',
    );
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('A');
  });

  it('lista apenas adotados quando status=adopted', async () => {
    await createAnimal({ name: 'Avail', status: 'available' });
    await createAnimal({ name: 'Adopted', status: 'adopted' });
    const res = await request(app).get('/api/v1/animals?status=adopted');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Adopted');
  });

  it('animal em tratamento retorna 404 no público', async () => {
    const animal = await createAnimal({ status: 'treatment' });
    const res = await request(app).get(`/api/v1/animals/${animal.id}`);
    expect(res.status).toBe(404);
  });

  it('público não pode criar animal', async () => {
    const res = await request(app).post('/api/v1/admin/animals').send({
      name: 'Rex',
      species: 'dog',
      sex: 'male',
      size: 'M',
      ageDescription: '1 ano',
      description: 'desc',
    });
    expect(res.status).toBe(401);
  });

  it('excluir animal com solicitação pendente retorna 409', async () => {
    await createUser({ email: 'admin@test.com', password: 'Password123!', role: 'admin' });
    const token = await loginAs('admin@test.com', 'Password123!');
    const animal = await createAnimal();
    await prisma.adoptionRequest.create({
      data: {
        animalId: animal.id,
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

    const res = await request(app)
      .delete(`/api/v1/admin/animals/${animal.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(409);
  });

  it('upload inválido não persiste mídia', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();

    const res = await request(app)
      .post(`/api/v1/admin/animals/${animal.id}/photo`)
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', Buffer.from('not-an-image'), {
        filename: 'x.txt',
        contentType: 'text/plain',
      });

    expect([400, 415]).toContain(res.status);
    const refreshed = await prisma.animal.findUnique({ where: { id: animal.id } });
    expect(refreshed?.photoUrl).toBeNull();
  });

  it('upload válido salva arquivo local e photoUrl', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();

    const res = await request(app)
      .post(`/api/v1/admin/animals/${animal.id}/photo`)
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', validJpeg, { filename: 'dog.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(200);
    expect(res.body.data.photoUrl).toContain('/uploads/animals/');
    await deleteLocalAsset(res.body.data.animal.photoPublicId);
  });

  it('remove arquivo recém-criado se o animal não existir', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const directory = path.resolve(process.cwd(), 'uploads-test', 'animals');
    await fs.mkdir(directory, { recursive: true });
    const before = new Set(await fs.readdir(directory));

    const res = await request(app)
      .post('/api/v1/admin/animals/00000000-0000-4000-8000-000000000000/photo')
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', validJpeg, { filename: 'dog.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(404);
    expect(await fs.readdir(directory)).toEqual([...before]);
  });

  it('substitui foto e remove a anterior', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();
    const upload = () => request(app)
      .post(`/api/v1/admin/animals/${animal.id}/photo`)
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', validJpeg, { filename: 'dog.jpg', contentType: 'image/jpeg' });

    const first = await upload();
    const oldPublicId = first.body.data.animal.photoPublicId as string;
    const second = await upload();
    const newPublicId = second.body.data.animal.photoPublicId as string;

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(newPublicId).not.toBe(oldPublicId);
    await expect(fs.access(path.resolve(process.cwd(), 'uploads-test', oldPublicId))).rejects.toThrow();
    await expect(fs.access(path.resolve(process.cwd(), 'uploads-test', newPublicId))).resolves.toBeUndefined();
    await deleteLocalAsset(newPublicId);
  });

  it('rejeita arquivo maior que o limite', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();
    const res = await request(app)
      .post(`/api/v1/admin/animals/${animal.id}/photo`)
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', Buffer.alloc(5 * 1024 * 1024 + 1), { filename: 'large.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(413);
  });

  it('rejeita imagem corrompida mesmo com MIME de imagem', async () => {
    await createUser({ email: 'vol@test.com', password: 'Password123!', role: 'voluntario' });
    const token = await loginAs('vol@test.com', 'Password123!');
    const animal = await createAnimal();
    const res = await request(app)
      .post(`/api/v1/admin/animals/${animal.id}/photo`)
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', Buffer.from('not a real image'), { filename: 'broken.png', contentType: 'image/png' });
    expect(res.status).toBe(415);
  });
});
