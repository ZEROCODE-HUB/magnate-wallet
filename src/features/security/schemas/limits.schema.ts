import { z } from 'zod';
import { parseMoney } from '../../../shared/localization/money';
export const limitRequestSchema = z.object({
  income: z
    .string()
    .min(1, 'Ingresá un monto aproximado.')
    .refine((value) => parseMoney(value) > 0, 'Ingresá un monto válido con hasta dos decimales.'),
  comment: z.string().max(500, 'Máximo 500 caracteres.'),
});
