import { z } from 'zod';
import { validateEmail } from '../../../shared/utils/identity';
export const signInSchema = z.object({
  email: z.string().refine(validateEmail, 'Ingresá un correo válido.'),
  password: z.string().min(6, 'Ingresá tu contraseña.'),
});
export const codeSchema = z.object({
  code: z.string().length(6, 'El código debe tener 6 dígitos.'),
});
