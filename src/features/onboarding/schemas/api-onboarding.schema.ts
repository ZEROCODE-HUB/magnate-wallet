import { z } from 'zod';
import { validateCuit, validateEmail } from '../../../shared/utils/identity';
import { perfilFisicaFormularioSchema, type prepararPerfilFisica } from './persona-fisica.schema';

export const tipoPersonaSchema = z.enum(['fisica', 'juridica']);
const evidenciaAltaSchema = z.object({
  tipo: z.string(),
  sujeto: z.enum(['titular', 'representante', 'empresa']),
  etiqueta: z.string(),
  documentoId: z.uuid().nullable(),
  estado: z.enum(['faltante', 'pendiente', 'vigente', 'rechazado']),
  observacion: z.string().nullable(),
  permitePdf: z.boolean().optional(),
  reemplazado: z.boolean().optional(),
});
export const estadoAltaSchema = z.object({
  id: z.uuid(),
  tipoPersona: tipoPersonaSchema,
  paso: z.enum(['solicitud', 'identidad', 'aprobacion', 'firma', 'cvu', 'activa']),
  estado: z.enum(['en_curso', 'trabada', 'rechazada', 'activa']),
  requiereCorreccion: z.boolean(),
  puedeAdjuntar: z.boolean(),
  puedeEnviar: z.boolean(),
  requiereContrasena: z.boolean().optional(),
  evidencia: z.array(evidenciaAltaSchema),
});

export type EvidenciaAlta = z.infer<typeof evidenciaAltaSchema>;
export type EstadoAlta = z.infer<typeof estadoAltaSchema>;
export type DatosAlta = {
  nombre: string;
  cuit: string;
  email: string;
} & (
  | { tipoPersona: 'fisica'; perfilFisica: ReturnType<typeof prepararPerfilFisica> }
  | { tipoPersona: 'juridica'; representante: { nombre: string; cuit: string } }
);

const nombreValido = (value: string) => value.trim().length >= 3 && value.trim().length <= 200;
const cuitValido = (value: string) => /^[0-9 -]{11,16}$/.test(value) && validateCuit(value);

const camposTitular = {
  nombre: z.string().refine(nombreValido, 'Ingresá el nombre completo o la razón social.'),
  cuit: z.string().refine(cuitValido, 'Ingresá un CUIT o CUIL válido.'),
  email: z.string().trim().max(254).refine(validateEmail, 'Ingresá un correo válido.'),
};

export const formularioFisicaSchema = z.object({
  ...camposTitular,
  perfilFisica: perfilFisicaFormularioSchema,
});

export const formularioEmpresaSchema = z
  .object({
    ...camposTitular,
    representanteNombre: z.string(),
    representanteCuit: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!nombreValido(data.representanteNombre)) {
      ctx.addIssue({
        code: 'custom',
        path: ['representanteNombre'],
        message: 'Ingresá el nombre del representante.',
      });
    }
    if (!cuitValido(data.representanteCuit)) {
      ctx.addIssue({
        code: 'custom',
        path: ['representanteCuit'],
        message: 'Ingresá un CUIT o CUIL válido.',
      });
    } else if (data.cuit.replace(/\D/g, '') === data.representanteCuit.replace(/\D/g, '')) {
      ctx.addIssue({
        code: 'custom',
        path: ['representanteCuit'],
        message: 'El CUIT del representante debe ser distinto del de la empresa.',
      });
    }
  });

export type ValoresAltaFisica = z.input<typeof formularioFisicaSchema>;
