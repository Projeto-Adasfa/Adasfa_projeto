import { z } from 'zod';

export const adminAdoptionsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export type AdminAdoptionsQuery = z.infer<typeof adminAdoptionsQuerySchema>;
