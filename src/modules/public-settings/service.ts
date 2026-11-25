import { prisma } from '../../lib/prisma';
import { normalizeBrazilianPhone } from '../../lib/phone';
import type { UpdateSettingsInput } from './schemas';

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

export async function updateSettings(input: UpdateSettingsInput) {
  const settings = await ensureSettings();

  let ngoWhatsapp = input.ngoWhatsapp;
  if (typeof ngoWhatsapp === 'string') {
    ngoWhatsapp = normalizeBrazilianPhone(ngoWhatsapp);
  }

  const updated = await prisma.ngoSettings.update({
    where: { id: settings.id },
    data: {
      ...(input.ngoWhatsapp !== undefined ? { ngoWhatsapp } : {}),
      ...(input.pixKey !== undefined ? { pixKey: input.pixKey } : {}),
      ...(input.pixBeneficiary !== undefined ? { pixBeneficiary: input.pixBeneficiary } : {}),
      ...(input.pixQrCodeUrl !== undefined ? { pixQrCodeUrl: input.pixQrCodeUrl } : {}),
    },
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
