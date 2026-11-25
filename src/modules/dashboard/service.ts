import { prisma } from '../../lib/prisma';

export async function getSummary() {
  const [
    availableAnimals,
    adoptedAnimals,
    animalsInTreatment,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
  ] = await prisma.$transaction([
    prisma.animal.count({ where: { deletedAt: null, status: 'available' } }),
    prisma.animal.count({ where: { deletedAt: null, status: 'adopted' } }),
    prisma.animal.count({ where: { deletedAt: null, status: 'treatment' } }),
    prisma.adoptionRequest.count({ where: { status: 'pending' } }),
    prisma.adoptionRequest.count({ where: { status: 'approved' } }),
    prisma.adoptionRequest.count({ where: { status: 'rejected' } }),
  ]);

  return {
    availableAnimals,
    adoptedAnimals,
    animalsInTreatment,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
  };
}
