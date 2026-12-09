import { z } from 'zod';
import { parseMoney } from '../../../shared/localization/money';
const money = z
  .string()
  .trim()
  .min(1, 'Ingresá un monto.')
  .refine(
    (value) => /^\d+(?:[,.]\d{0,2})?$/.test(value),
    'Usá un monto válido con hasta dos decimales.',
  )
  .refine((value) => parseMoney(value) > 0, 'Ingresá un monto válido mayor a cero.');
export const transferSchema = z.object({
  recipient: z.string().trim().min(6, 'Ingresá un alias o CVU válido.'),
  amount: money,
  reason: z.string().max(140, 'El motivo tiene un máximo de 140 caracteres.'),
});
