import { z } from 'zod';

export const animalIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const publicAnimalsQuerySchema = z.object({
  species: z.enum(['dog', 'cat']).optional(),
  sex: z.enum(['male', 'female']).optional(),
  size: z.enum(['P', 'M', 'G']).optional(),
  status: z.enum(['available', 'adopted']).optional().default('available'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export const adminAnimalsQuerySchema = z.object({
  species: z.enum(['dog', 'cat']).optional(),
  sex: z.enum(['male', 'female']).optional(),
  size: z.enum(['P', 'M', 'G']).optional(),
  status: z.enum(['available', 'adopted', 'treatment']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

export const createAnimalSchema = z.object({
  name: z.string().min(1).max(120),
  species: z.enum(['dog', 'cat']),
  sex: z.enum(['male', 'female']),
  size: z.enum(['P', 'M', 'G']),
  ageDescription: z.string().min(1).max(80),
  description: z.string().min(1).max(5000),
  status: z.enum(['available', 'treatment']).optional().default('available'),
});

export const updateAnimalSchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    species: z.enum(['dog', 'cat']).optional(),
    sex: z.enum(['male', 'female']).optional(),
    size: z.enum(['P', 'M', 'G']).optional(),
    ageDescription: z.string().min(1).max(80).optional(),
    description: z.string().min(1).max(5000).optional(),
    status: z.enum(['available', 'treatment']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
  });

export const markAdoptedSchema = z.object({
  adoptionDate: z.string().datetime().optional(),
  notes: z.string().max(2000).optional(),
});

export type CreateAnimalInput = z.infer<typeof createAnimalSchema>;
export type UpdateAnimalInput = z.infer<typeof updateAnimalSchema>;
export type PublicAnimalsQuery = z.infer<typeof publicAnimalsQuerySchema>;
export type AdminAnimalsQuery = z.infer<typeof adminAnimalsQuerySchema>;
export type MarkAdoptedInput = z.infer<typeof markAdoptedSchema>;
