import { z } from 'zod';

export const updateSettingsSchema = z
  .object({
    ngoWhatsapp: z.string().min(8).max(30).nullable().optional(),
    pixKey: z.string().min(1).max(200).nullable().optional(),
    pixBeneficiary: z.string().min(1).max(200).nullable().optional(),
    pixQrCodeUrl: z.string().url().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
  });

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
