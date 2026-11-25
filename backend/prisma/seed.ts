import { promises as fs } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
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

async function main() {
  const name = process.env.SEED_ADMIN_NAME ?? 'Administrador';
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be set with at least 8 characters.');
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  await prisma.user.upsert({
    where: { email },
    update: { name, role: 'admin', isActive: true },
    create: { name, email, passwordHash, role: 'admin', isActive: true },
  });

  const settings = await prisma.ngoSettings.findFirst();
  if (!settings) {
    await prisma.ngoSettings.create({
      data: {
        ngoWhatsapp: '+557981227050',
        pixKey: '07.173.074/0001-79',
        pixBeneficiary: 'Associação Defensora dos Animais São Francisco de Assis',
      },
    });
  } else {
    await prisma.ngoSettings.update({
      where: { id: settings.id },
      data: {
        ...(['+5571999999999', '+5579998459915', '+5571982574983'].includes(settings.ngoWhatsapp ?? '')
          ? { ngoWhatsapp: '+557981227050' }
          : {}),
        ...(settings.pixKey === 'adafa@pix.ong.br' ? { pixKey: '07.173.074/0001-79' } : {}),
        ...(settings.pixBeneficiary === 'ONG ADAFA' ? { pixBeneficiary: 'Associação Defensora dos Animais São Francisco de Assis' } : {}),
        ...(settings.pixQrCodeUrl?.startsWith('https://api.qrserver.com/v1/create-qr-code/') ? { pixQrCodeUrl: null } : {}),
      },
    });
  }

  await archivePreviousDemoData();

  for (const input of animals) {
    const animal = await upsertAnimal(input);
    if (input.adoptionDate) {
      await prisma.adoption.upsert({
        where: { animalId: animal.id },
        update: { adoptionDate: input.adoptionDate, notes: input.description },
        create: {
          animalId: animal.id,
          adoptionDate: input.adoptionDate,
          notes: input.description,
        },
      });
    }
  }

  console.log(`Seed concluído: ${animals.length} animais cadastrados ou atualizados.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
