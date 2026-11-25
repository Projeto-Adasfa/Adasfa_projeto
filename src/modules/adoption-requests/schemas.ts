import { z } from 'zod';

export const createAdoptionRequestSchema = z.object({
  animalId: z.string().uuid(),
  applicantName: z.string().min(2).max(120),
  applicantWhatsapp: z.string().min(8).max(30),
  applicantEmail: z.string().email().transform((v) => v.trim().toLowerCase()),
  city: z.string().min(2).max(100),
  neighborhood: z.string().min(2).max(100),
  housingType: z.enum(['house', 'apartment']),
  hasOtherPets: z.boolean(),
  agreedToTerms: z.boolean().refine((v) => v === true, {
    message: 'É necessário aceitar os termos.',
  }),
});

export const adoptionRequestIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const adminAdoptionRequestsQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  animalId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export type CreateAdoptionRequestInput = z.infer<typeof createAdoptionRequestSchema>;
export type AdminAdoptionRequestsQuery = z.infer<typeof adminAdoptionRequestsQuerySchema>;
