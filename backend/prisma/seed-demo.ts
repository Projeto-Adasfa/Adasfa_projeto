import { promises as fs } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { config as loadDotenv } from 'dotenv';

loadDotenv();

const prisma = new PrismaClient();
const photosDirectory = path.resolve(process.cwd(), 'uploads', 'animals');
const seedPhotosDirectory = path.resolve(process.cwd(), 'prisma', 'seed-assets');
const publicBaseUrl = (process.env.PUBLIC_BASE_URL ?? 'http://localhost:3333').replace(/\/$/, '');

type SeedAnimal = {
  name: string;
  species: 'dog' | 'cat';
  sex: 'male' | 'female';
  size: 'P' | 'M' | 'G';
  ageDescription: string;
  description: string;
  photoFile: string;
  status: 'available' | 'adopted';
  adoptionDate?: Date;
};

const animals: SeedAnimal[] = [
  { name: 'Floquinha', species: 'cat', sex: 'male', size: 'P', ageDescription: '1 ano', description: 'Carinhoso e curioso, está pronto para encontrar uma família.', photoFile: 'pet-1.png', status: 'available' },
  { name: 'Pandora', species: 'dog', sex: 'female', size: 'M', ageDescription: '2 anos', description: 'Carinhosa e companheira, espera por um lar acolhedor.', photoFile: 'pet-2.png', status: 'available' },
  { name: 'Paçoca', species: 'dog', sex: 'male', size: 'M', ageDescription: '4 anos', description: 'Companheiro e brincalhão, está em busca de uma família.', photoFile: 'pet-3.png', status: 'available' },
  { name: 'Safira', species: 'dog', sex: 'male', size: 'P', ageDescription: '7 anos', description: 'Tranquila e doce, merece um lar cheio de cuidado.', photoFile: 'pet-4.png', status: 'available' },
  { name: 'Banguela', species: 'cat', sex: 'male', size: 'P', ageDescription: '6 anos', description: 'Carinhoso e sossegado, procura uma família para chamar de sua.', photoFile: 'pet-5.png', status: 'available' },
  { name: 'Lola', species: 'cat', sex: 'female', size: 'P', ageDescription: '8 anos', description: 'Gentil e companheira, pronta para viver um novo começo.', photoFile: 'pet-6.png', status: 'available' },
  { name: 'Gisele', species: 'dog', sex: 'female', size: 'M', ageDescription: '3 anos', description: 'Afetuosa e curiosa, espera por uma família responsável.', photoFile: 'pet-7.png', status: 'available' },
  { name: 'Belinha', species: 'cat', sex: 'female', size: 'P', ageDescription: '6 meses', description: 'Brincalhona e doce, quer crescer junto de uma família amorosa.', photoFile: 'pet-8.png', status: 'available' },
  { name: 'Mel', species: 'cat', sex: 'female', size: 'P', ageDescription: '5 anos', description: 'Carinhosa e calma, está pronta para adoção responsável.', photoFile: 'pet-9.png', status: 'available' },
  { name: 'Laika', species: 'dog', sex: 'female', size: 'M', ageDescription: 'Idade não informada', description: 'Laika encontrou uma família e começou uma nova história com apoio da ADASFA.', photoFile: 'laika-adotada.png', status: 'adopted', adoptionDate: new Date('2025-11-06T12:00:00.000Z') },
];

const previousDemoAnimals = [
  { name: 'Luna', species: 'dog', description: 'Cadela carinhosa, vacinada e castrada. Ideal para apartamento.' },
  { name: 'Mingau', species: 'cat', description: 'Gato dócil e brincalhão. Convive bem com outros felinos.' },
  { name: 'Thor', species: 'dog', description: 'Em tratamento veterinário. Ainda não disponível para adoção.' },
  { name: 'Belinha', species: 'dog', description: 'Já adotada. Histórico mantido no sistema.' },
  { name: 'Frajola', species: 'cat', description: 'Adotado presencialmente na feira da ONG.' },
] as const;

async function ensurePhoto(filename: string) {
  await fs.mkdir(photosDirectory, { recursive: true });
  const destination = path.join(photosDirectory, filename);
  try {
    await fs.access(destination);
  } catch {
    await fs.copyFile(path.join(seedPhotosDirectory, filename), destination);
  }
  return {
    photoUrl: `${publicBaseUrl}/uploads/animals/${filename}`,
    photoPublicId: `animals/${filename}`,
  };
}

async function upsertAnimal(input: SeedAnimal) {
  const existing = await prisma.animal.findFirst({
    where: { name: input.name, species: input.species, deletedAt: null },
  });
  const photo = await ensurePhoto(input.photoFile);
  if (existing) {
    const update = {
      ...(existing.photoUrl ? {} : photo),
      ...(input.adoptionDate && existing.status !== 'adopted' ? { status: 'adopted' as const } : {}),
    };
    return Object.keys(update).length
      ? prisma.animal.update({ where: { id: existing.id }, data: update })
      : existing;
  }
  const data = {
    name: input.name,
    species: input.species,
    sex: input.sex,
    size: input.size,
    ageDescription: input.ageDescription,
    description: input.description,
    status: input.status,
    ...photo,
    ...(input.adoptionDate ? { updatedAt: input.adoptionDate } : {}),
  };

  return prisma.animal.create({ data });
}

async function archivePreviousDemoData() {
  for (const demo of previousDemoAnimals) {
    await prisma.animal.updateMany({
      where: { ...demo, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }
  await prisma.adoptionRequest.updateMany({
    where: { applicantEmail: 'maria.silva@example.com', status: 'pending' },
    data: { status: 'rejected' },
  });
}

function assertDisposableDemoDatabase() {
  const rawUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'true' || !rawUrl) {
    throw new Error('Demo seed requires ALLOW_DEMO_SEED=true and a disposable non-production database.');
  }
  const databaseUrl = new URL(rawUrl);
  const databaseName = databaseUrl.pathname.slice(1);
  if (
    !/(?:_demo|_test)$/.test(databaseName) ||
    !['localhost', '127.0.0.1', '[::1]', 'postgres'].includes(databaseUrl.hostname)
  ) {
    throw new Error('Demo seed is allowed only for local databases ending in _demo or _test.');
  }
}

async function main() {
  assertDisposableDemoDatabase();
  await archivePreviousDemoData();

  for (const input of animals) {
    const animal = await upsertAnimal(input);
    if (input.adoptionDate) {
      await prisma.adoption.upsert({
        where: { animalId: animal.id },
        update: { adoptionDate: input.adoptionDate, notes: input.description },
        create: { animalId: animal.id, adoptionDate: input.adoptionDate, notes: input.description },
      });
    }
  }
  console.log(`Seed de demonstração concluído: ${animals.length} animais.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
