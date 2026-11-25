import type { AdoptionRequest, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, isConcurrencyConflict, notFound } from '../../lib/errors';
import { normalizeBrazilianPhone } from '../../lib/phone';
import { buildWhatsAppUrl } from '../../lib/whatsapp';
import { toPublicAnimal } from '../animals/service';
import type { AdminAdoptionRequestsQuery, CreateAdoptionRequestInput } from './schemas';
import { recordAudit } from '../../lib/audit';

function toAdminRequest(request: AdoptionRequest & { animal?: Parameters<typeof toPublicAnimal>[0] }) {
  return {
    id: request.id,
    animalId: request.animalId,
    applicantName: request.applicantName,
    applicantWhatsapp: request.applicantWhatsapp,
    applicantEmail: request.applicantEmail,
    city: request.city,
    neighborhood: request.neighborhood,
    housingType: request.housingType,
    hasOtherPets: request.hasOtherPets,
    agreedToTerms: request.agreedToTerms,
    status: request.status,
    createdAt: request.createdAt.toISOString(),
    updatedAt: request.updatedAt.toISOString(),
    ...(request.animal ? { animal: toPublicAnimal(request.animal) } : {}),
  };
}

export async function createAdoptionRequest(input: CreateAdoptionRequestInput) {
  const whatsapp = normalizeBrazilianPhone(input.applicantWhatsapp);

  const { animal, request } = await prisma.$transaction(async (tx) => {
    const animal = await tx.animal.findFirst({
      where: { id: input.animalId, deletedAt: null },
    });
    if (!animal) throw notFound('Animal não encontrado.');
    if (animal.status !== 'available') throw conflict('Animal não está disponível para adoção.');

    const request = await tx.adoptionRequest.create({
      data: {
        animalId: animal.id,
        applicantName: input.applicantName,
        applicantWhatsapp: whatsapp,
        applicantEmail: input.applicantEmail,
        city: input.city,
        neighborhood: input.neighborhood,
        housingType: input.housingType,
        hasOtherPets: input.hasOtherPets,
        agreedToTerms: true,
        status: 'pending',
      },
    });
    return { animal, request };
  }, { isolationLevel: 'Serializable' }).catch((error: unknown) => {
    if (isConcurrencyConflict(error)) throw conflict('Animal foi atualizado durante a solicitação.');
    throw error;
  });

  const settings = await prisma.ngoSettings.findFirst();
  const whatsappUrl = buildWhatsAppUrl({
    ngoWhatsapp: settings?.ngoWhatsapp,
    animalName: animal.name,
    requestId: request.id,
    applicantName: request.applicantName,
    applicantWhatsapp: request.applicantWhatsapp,
    applicantEmail: request.applicantEmail,
    city: request.city,
    neighborhood: request.neighborhood,
    housingType: request.housingType,
    hasOtherPets: request.hasOtherPets,
  });

  return {
    id: request.id,
    status: request.status,
    whatsappUrl,
  };
}

export async function listAdminRequests(query: AdminAdoptionRequestsQuery) {
  const where: Prisma.AdoptionRequestWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.animalId ? { animalId: query.animalId } : {}),
  };

  const [total, requests] = await prisma.$transaction([
    prisma.adoptionRequest.count({ where }),
    prisma.adoptionRequest.findMany({
      where,
      include: { animal: true },
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);

  return {
    data: requests.map(toAdminRequest),
    meta: { page: query.page, limit: query.limit, total },
  };
}

export async function getAdminRequestById(id: string) {
  const request = await prisma.adoptionRequest.findUnique({
    where: { id },
    include: { animal: true },
  });
  if (!request) {
    throw notFound('Solicitação não encontrada.');
  }
  return toAdminRequest(request);
}

export async function approveRequest(id: string, actorUserId: string) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.adoptionRequest.findUnique({ where: { id } });
    if (!request) {
      throw notFound('Solicitação não encontrada.');
    }
    if (request.status !== 'pending') {
      throw conflict('Solicitação já finalizada.');
    }

    const animal = await tx.animal.findFirst({
      where: { id: request.animalId, deletedAt: null },
    });
    if (!animal) {
      throw notFound('Animal não encontrado.');
    }
    if (animal.status !== 'available') {
      throw conflict('Animal não está disponível.');
    }

    const existingAdoption = await tx.adoption.findUnique({
      where: { animalId: animal.id },
    });
    if (existingAdoption) {
      throw conflict('Animal já possui adoção registrada.');
    }

    const approved = await tx.adoptionRequest.updateMany({
      where: { id, status: 'pending' },
      data: { status: 'approved' },
    });
    if (approved.count !== 1) {
      throw conflict('Conflito ao aprovar solicitação.');
    }

    const animalUpdated = await tx.animal.updateMany({
      where: { id: animal.id, status: 'available', deletedAt: null },
      data: { status: 'adopted' },
    });
    if (animalUpdated.count !== 1) {
      throw conflict('Conflito ao atualizar animal.');
    }

    const adoption = await tx.adoption.create({
      data: {
        animalId: animal.id,
        adoptionRequestId: request.id,
        adoptionDate: new Date(),
      },
    });

    await tx.adoptionRequest.updateMany({
      where: {
        animalId: animal.id,
        status: 'pending',
        id: { not: request.id },
      },
      data: { status: 'rejected' },
    });

    await recordAudit(tx, {
      actorUserId,
      action: 'adoption_request.approved',
      entity: 'adoption_request',
      entityId: request.id,
      details: { animalId: animal.id },
    });

    return {
      request: {
        id: request.id,
        status: 'approved' as const,
        animalId: animal.id,
      },
      adoption: {
        id: adoption.id,
        animalId: adoption.animalId,
        adoptionRequestId: adoption.adoptionRequestId,
        adoptionDate: adoption.adoptionDate.toISOString(),
        createdAt: adoption.createdAt.toISOString(),
      },
    };
  }, { isolationLevel: 'Serializable' }).catch((error: unknown) => {
    if (isConcurrencyConflict(error)) throw conflict('Solicitação entrou em conflito com outra adoção.');
    throw error;
  });
}

export async function rejectRequest(id: string, actorUserId: string) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.adoptionRequest.findUnique({ where: { id } });
    if (!request) throw notFound('Solicitação não encontrada.');
    if (request.status !== 'pending') throw conflict('Solicitação já finalizada.');

    const updated = await tx.adoptionRequest.updateMany({
      where: { id, status: 'pending' },
      data: { status: 'rejected' },
    });
    if (updated.count !== 1) throw conflict('Conflito ao rejeitar solicitação.');

    await recordAudit(tx, {
      actorUserId,
      action: 'adoption_request.rejected',
      entity: 'adoption_request',
      entityId: request.id,
      details: { animalId: request.animalId },
    });

    return { id, status: 'rejected' as const, animalId: request.animalId };
  });
}
