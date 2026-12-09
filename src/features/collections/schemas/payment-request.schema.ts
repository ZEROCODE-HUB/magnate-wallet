import { z } from 'zod';
import { parseMoney } from '../../../shared/localization/money';
export const paymentRequestSchema = z.object({
  amount: z
    .string()
    .min(1, 'Ingresá un monto.')
    .refine((value) => parseMoney(value) > 0, 'Ingresá un monto válido con hasta dos decimales.'),
  reason: z.string().trim().min(1, 'Ingresá un concepto.').max(140, 'Máximo 140 caracteres.'),
});
