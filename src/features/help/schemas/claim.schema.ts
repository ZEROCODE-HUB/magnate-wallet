import { z } from 'zod';
export const claimSchema = z.object({
  category: z.string().min(1, 'Elegí el motivo del reclamo.'),
  message: z
    .string()
    .trim()
    .min(15, 'Contanos qué pasó en al menos 15 caracteres.')
    .max(1000, 'Máximo 1000 caracteres.'),
});
