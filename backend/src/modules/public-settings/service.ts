import { prisma } from '../../lib/prisma';
import { normalizeBrazilianPhone } from '../../lib/phone';
import type { UpdateSettingsInput } from './schemas';
import { recordAudit } from '../../lib/audit';

async function ensureSettings() {
  const existing = await prisma.ngoSettings.findFirst();
  if (existing) return existing;
  return prisma.ngoSettings.create({ data: {} });
}

export async function getPublicSettings() {
  const settings = await ensureSettings();
  return {
    ngoWhatsapp: settings.ngoWhatsapp,
    pixKey: settings.pixKey,
    pixBeneficiary: settings.pixBeneficiary,
    pixQrCodeUrl: settings.pixQrCodeUrl,
  };
}

export async function getAdminSettings() {
  const settings = await ensureSettings();
  return {
    id: settings.id,
    ngoWhatsapp: settings.ngoWhatsapp,
    pixKey: settings.pixKey,
    pixBeneficiary: settings.pixBeneficiary,
    pixQrCodeUrl: settings.pixQrCodeUrl,
    updatedAt: settings.updatedAt.toISOString(),
  };
}

export async function updateSettings(actorUserId: string, input: UpdateSettingsInput) {
  const settings = await ensureSettings();

  let ngoWhatsapp = input.ngoWhatsapp;
  if (typeof ngoWhatsapp === 'string') {
    ngoWhatsapp = normalizeBrazilianPhone(ngoWhatsapp);
  }

  const changedFields = (['ngoWhatsapp', 'pixKey', 'pixBeneficiary', 'pixQrCodeUrl'] as const)
    .filter((field) => input[field] !== undefined);
  const updated = await prisma.$transaction(async (tx) => {
    const updated = await tx.ngoSettings.update({
      where: { id: settings.id },
      data: {
        ...(input.ngoWhatsapp !== undefined ? { ngoWhatsapp } : {}),
        ...(input.pixKey !== undefined ? { pixKey: input.pixKey } : {}),
        ...(input.pixBeneficiary !== undefined ? { pixBeneficiary: input.pixBeneficiary } : {}),
        ...(input.pixQrCodeUrl !== undefined ? { pixQrCodeUrl: input.pixQrCodeUrl } : {}),
      },
    });
    if (changedFields.length) {
      await recordAudit(tx, {
        actorUserId,
        action: 'settings.updated',
        entity: 'ngo_settings',
        entityId: updated.id,
        details: { changedFields },
      });
    }
    return updated;
  });

  return {
    id: updated.id,
    ngoWhatsapp: updated.ngoWhatsapp,
    pixKey: updated.pixKey,
    pixBeneficiary: updated.pixBeneficiary,
    pixQrCodeUrl: updated.pixQrCodeUrl,
    updatedAt: updated.updatedAt.toISOString(),
  };
}
