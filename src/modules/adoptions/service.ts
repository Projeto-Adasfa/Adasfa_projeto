import { prisma } from '../../lib/prisma';
import { toPublicAnimal } from '../animals/service';
import type { AdminAdoptionsQuery } from './schemas';

export async function listAdoptions(query: AdminAdoptionsQuery) {
  const [total, adoptions] = await prisma.$transaction([
    prisma.adoption.count(),
    prisma.adoption.findMany({
      include: { animal: true },
      orderBy: { adoptionDate: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);

  return {
    data: adoptions.map((adoption) => ({
      id: adoption.id,
      animalId: adoption.animalId,
      adoptionRequestId: adoption.adoptionRequestId,
      adoptionDate: adoption.adoptionDate.toISOString(),
      notes: adoption.notes,
      createdAt: adoption.createdAt.toISOString(),
      animal: toPublicAnimal(adoption.animal),
    })),
    meta: { page: query.page, limit: query.limit, total },
  };
}
