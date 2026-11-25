import { Prisma, type Animal } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, notFound } from '../../lib/errors';
import type {
  AdminAnimalsQuery,
  CreateAnimalInput,
  MarkAdoptedInput,
  PublicAnimalsQuery,
  UpdateAnimalInput,
} from './schemas';

export function toPublicAnimal(animal: Animal) {
  return {
    id: animal.id,
    name: animal.name,
    species: animal.species,
    sex: animal.sex,
    size: animal.size,
    ageDescription: animal.ageDescription,
    description: animal.description,
    photoUrl: animal.photoUrl,
    status: animal.status,
    createdAt: animal.createdAt.toISOString(),
    updatedAt: animal.updatedAt.toISOString(),
  };
}

export function toAdminAnimal(animal: Animal) {
  return {
    ...toPublicAnimal(animal),
    photoPublicId: animal.photoPublicId,
    deletedAt: animal.deletedAt ? animal.deletedAt.toISOString() : null,
  };
}

export async function listPublicAnimals(query: PublicAnimalsQuery) {
  const where: Prisma.AnimalWhereInput = {
    deletedAt: null,
    status: query.status,
    ...(query.species ? { species: query.species } : {}),
    ...(query.sex ? { sex: query.sex } : {}),
    ...(query.size ? { size: query.size } : {}),
  };

  const [total, animals] = await prisma.$transaction([
    prisma.animal.count({ where }),
    prisma.animal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: { adoption: { select: { adoptionDate: true } } },
    }),
  ]);

  return {
    data: animals.map((animal) => ({
      ...toPublicAnimal(animal),
      ...(animal.adoption ? { adoptionDate: animal.adoption.adoptionDate.toISOString() } : {}),
    })),
    meta: { page: query.page, limit: query.limit, total },
  };
}

export async function getPublicAnimalById(id: string) {
  const animal = await prisma.animal.findFirst({
    where: { id, deletedAt: null },
    include: { adoption: { select: { adoptionDate: true } } },
  });

  if (!animal || animal.status === 'treatment') {
    throw notFound('Animal não encontrado.');
  }

  return {
    ...toPublicAnimal(animal),
    ...(animal.adoption ? { adoptionDate: animal.adoption.adoptionDate.toISOString() } : {}),
  };
}

export async function listAdminAnimals(query: AdminAnimalsQuery) {
  const where: Prisma.AnimalWhereInput = {
    deletedAt: null,
    ...(query.status ? { status: query.status } : {}),
    ...(query.species ? { species: query.species } : {}),
    ...(query.sex ? { sex: query.sex } : {}),
    ...(query.size ? { size: query.size } : {}),
  };

  const [total, animals] = await prisma.$transaction([
    prisma.animal.count({ where }),
    prisma.animal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);

  return {
    data: animals.map(toAdminAnimal),
    meta: { page: query.page, limit: query.limit, total },
  };
}

export async function getAdminAnimalById(id: string) {
  const animal = await prisma.animal.findFirst({
    where: { id, deletedAt: null },
  });
  if (!animal) {
    throw notFound('Animal não encontrado.');
  }
  return toAdminAnimal(animal);
}

export async function createAnimal(input: CreateAnimalInput) {
  const animal = await prisma.animal.create({
    data: {
      name: input.name,
      species: input.species,
      sex: input.sex,
      size: input.size,
      ageDescription: input.ageDescription,
      description: input.description,
      status: input.status,
    },
  });
  return toAdminAnimal(animal);
}

export async function updateAnimal(id: string, input: UpdateAnimalInput) {
  const animal = await prisma.animal.findFirst({ where: { id, deletedAt: null } });
  if (!animal) {
    throw notFound('Animal não encontrado.');
  }

  if (animal.status === 'adopted') {
    throw conflict('Animal já adotado não pode ser alterado.');
  }

  const updated = await prisma.animal.update({
    where: { id },
    data: {
      name: input.name,
      species: input.species,
      sex: input.sex,
      size: input.size,
      ageDescription: input.ageDescription,
      description: input.description,
      status: input.status,
    },
  });

  return toAdminAnimal(updated);
}

export async function softDeleteAnimal(id: string) {
  const animal = await prisma.animal.findFirst({ where: { id, deletedAt: null } });
  if (!animal) {
    throw notFound('Animal não encontrado.');
  }

  const pendingCount = await prisma.adoptionRequest.count({
    where: { animalId: id, status: 'pending' },
  });
  if (pendingCount > 0) {
    throw conflict('Não é possível excluir animal com solicitações pendentes.');
  }

  await prisma.animal.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function updateAnimalPhoto(
  id: string,
  photo: { photoUrl: string; photoPublicId: string },
) {
  const animal = await prisma.animal.findFirst({ where: { id, deletedAt: null } });
  if (!animal) {
    throw notFound('Animal não encontrado.');
  }

  const updated = await prisma.animal.update({
    where: { id },
    data: {
      photoUrl: photo.photoUrl,
      photoPublicId: photo.photoPublicId,
    },
  });

  return { animal: toAdminAnimal(updated), previousPublicId: animal.photoPublicId };
}

export async function markAnimalAdoptedManually(id: string, input: MarkAdoptedInput) {
  return prisma.$transaction(async (tx) => {
    const animal = await tx.animal.findFirst({ where: { id, deletedAt: null } });
    if (!animal) {
      throw notFound('Animal não encontrado.');
    }
    if (animal.status !== 'available') {
      throw conflict('Somente animais disponíveis podem ser marcados como adotados.');
    }

    const existingAdoption = await tx.adoption.findUnique({ where: { animalId: id } });
    if (existingAdoption) {
      throw conflict('Animal já possui registro de adoção.');
    }

    const adoptionDate = input.adoptionDate ? new Date(input.adoptionDate) : new Date();

    const updatedAnimal = await tx.animal.updateMany({
      where: { id, status: 'available', deletedAt: null },
      data: { status: 'adopted' },
    });
    if (updatedAnimal.count !== 1) {
      throw conflict('Conflito ao atualizar status do animal.');
    }

    const adoption = await tx.adoption.create({
      data: {
        animalId: id,
        adoptionRequestId: null,
        adoptionDate,
        notes: input.notes ?? null,
      },
    });

    await tx.adoptionRequest.updateMany({
      where: { animalId: id, status: 'pending' },
      data: { status: 'rejected' },
    });

    return {
      adoption: {
        id: adoption.id,
        animalId: adoption.animalId,
        adoptionRequestId: adoption.adoptionRequestId,
        adoptionDate: adoption.adoptionDate.toISOString(),
        notes: adoption.notes,
        createdAt: adoption.createdAt.toISOString(),
      },
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }).catch((error: unknown) => {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === 'P2034' || error.code === 'P2002')
    ) {
      throw conflict('Adoção entrou em conflito com outra operação.');
    }
    throw error;
  });
}
