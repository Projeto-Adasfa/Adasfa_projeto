import type { Prisma } from '@prisma/client';

type AuditWriter = Pick<Prisma.TransactionClient, 'auditLog'>;

export async function recordAudit(
  writer: AuditWriter,
  entry: {
    actorUserId: string;
    action: string;
    entity: string;
    entityId: string;
    details?: Prisma.InputJsonObject;
  },
) {
  await writer.auditLog.create({
    data: {
      actorUserId: entry.actorUserId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      details: entry.details ?? {},
    },
  });
}
