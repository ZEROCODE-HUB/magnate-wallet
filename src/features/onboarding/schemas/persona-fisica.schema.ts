import { z } from 'zod';

export const consentimientosAltaSchema = z.object({
  version: z.string().min(1),
  textos: z.object({ terminos: z.string(), privacidad: z.string(), aviso: z.string() }),
});

export type ConsentimientosAlta = z.infer<typeof consentimientosAltaSchema>;

const campo = (min: number, max: number, mensaje: string) =>
  z.string().trim().min(min, mensaje).max(max, `Usá hasta ${max} caracteres.`);
const respuesta = z
  .enum(['', 'si', 'no'])
  .refine((valor): boolean => valor !== '', 'Seleccioná Sí o No.');
const importe = z
  .string()
  .trim()
  .transform((valor) => {
    if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(valor)) return valor.replace(/\./g, '');
    return valor;
  })
  .pipe(z.string().regex(/^\d{1,13}(?:[.,]\d{1,2})?$/, 'Ingresá un importe válido en pesos.'));

export const perfilFisicaFormularioSchema = z.object({
  telefono: z
    .string()
    .trim()
    .refine(
      (valor) =>
        /^\+?[0-9 ()-]{8,28}$/.test(valor) && /^\+?\d{8,15}$/.test(valor.replace(/[ ()-]/g, '')),
      'Ingresá un teléfono válido, con código de área.',
    ),
  dni: z
    .string()
    .trim()
    .refine(
      (valor) =>
        /^[\d.]{7,10}$/.test(valor) && /^(?=.*[1-9])\d{7,8}$/.test(valor.replace(/\./g, '')),
      'Ingresá un DNI válido.',
    ),
  nacionalidad: campo(2, 100, 'Ingresá tu nacionalidad.'),
  fechaNacimiento: z.iso
    .date()
    .refine(
      (fecha) => fecha >= '0001-01-01' && fecha < new Date().toISOString().slice(0, 10),
      'Ingresá una fecha de nacimiento pasada.',
    ),
  estadoCivil: campo(2, 60, 'Ingresá tu estado civil.'),
  actividad: campo(2, 160, 'Ingresá tu actividad principal.'),
  domicilio: z.object({
    calle: campo(2, 160, 'Ingresá la calle.'),
    numero: campo(1, 20, 'Ingresá el número de calle.'),
    localidad: campo(2, 100, 'Ingresá la localidad.'),
    provincia: campo(2, 100, 'Ingresá la provincia.'),
    codigoPostal: z
      .string()
      .trim()
      .regex(/^(?:\d{4}|[A-Za-z]\d{4}[A-Za-z]{3})$/, 'Ingresá un código postal argentino.'),
  }),
  propositoCuenta: campo(3, 500, 'Indicá para qué vas a usar la cuenta.'),
  origenFondos: campo(3, 500, 'Indicá el origen de los fondos.'),
  volumenMensualCobros: importe,
  volumenMensualPagos: importe,
  declaraPep: respuesta,
  declaraNoInclusionTerrorismo: z
    .boolean()
    .refine(Boolean, 'Confirmá esta declaración para continuar.'),
  declaraSujetoObligado: respuesta,
  declaraFondosTerceros: respuesta,
  versionConsentimientos: z.string().min(1, 'Aceptá los textos de prueba para continuar.'),
});

type PerfilFisicaFormulario = z.infer<typeof perfilFisicaFormularioSchema>;

export const perfilFisicaInicial: PerfilFisicaFormulario = {
  telefono: '',
  dni: '',
  nacionalidad: '',
  fechaNacimiento: '',
  estadoCivil: '',
  actividad: '',
  domicilio: {
    calle: '',
    numero: '',
    localidad: '',
    provincia: '',
    codigoPostal: '',
  },
  propositoCuenta: '',
  origenFondos: '',
  volumenMensualCobros: '',
  volumenMensualPagos: '',
  declaraPep: '',
  declaraNoInclusionTerrorismo: false,
  declaraSujetoObligado: '',
  declaraFondosTerceros: '',
  versionConsentimientos: '',
};

export function prepararPerfilFisica(perfil: PerfilFisicaFormulario) {
  return {
    ...perfil,
    domicilio: { ...perfil.domicilio, pais: 'Argentina' },
    declaraPep: perfil.declaraPep === 'si',
    declaraSujetoObligado: perfil.declaraSujetoObligado === 'si',
    declaraFondosTerceros: perfil.declaraFondosTerceros === 'si',
    aceptaConsentimientos: true,
  };
}
