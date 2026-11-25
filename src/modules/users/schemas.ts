import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'voluntario']),
});

export const updateUserSchema = z
  .object({
    name: z.string().min(2).max(120).optional(),
    email: z
      .string()
      .email()
      .transform((v) => v.trim().toLowerCase())
      .optional(),
    password: z.string().min(8).max(128).optional(),
    role: z.enum(['admin', 'voluntario']).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
  });

export const userIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
