import { z } from 'zod';
const centavos = z.number().int().safe();
const fecha = z.string().min(10);
export const clienteSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  email: z.string(),
  documento: z.string(),
  verificado: z.boolean(),
});
export const cuentaSchema = z.object({
  id: z.string(),
  titular: z.string(),
  alias: z.string(),
  cvu: z.string(),
  estado: z.enum(['activa', 'restringida_debitos', 'restringida_total', 'cerrada']),
  disponibleCentavos: centavos,
  pendienteCentavos: centavos,
  limites: z.object({
    porOperacionCentavos: centavos,
    diarioCentavos: centavos,
    mensualCentavos: centavos,
    usadoMesCentavos: centavos,
    renuevaEl: fecha,
  }),
});
export const movimientoSchema = z.object({
  id: z.string(),
  numero: z.string(),
  fecha,
  tipo: z.enum([
    'transferencia_entrante',
    'transferencia_saliente',
    'transferencia_interna',
    'pago_qr',
    'cobro_qr',
    'comision',
    'ajuste',
    'devolucion',
    'reversion',
    'retiro_comisiones',
  ]),
  estado: z.enum(['pendiente', 'en_revision', 'ejecutada', 'rechazada', 'revertida', 'programada']),
  montoCentavos: centavos,
  comisionCentavos: centavos,
  saldoPosteriorCentavos: centavos.nullable(),
  contraparte: z.object({
    nombre: z.string(),
    entidad: z.string().nullable(),
    cuentaFinal: z.string().nullable(),
  }),
  motivo: z.string().nullable(),
  referenciaRed: z.string().nullable(),
  motivoRechazo: z.string().nullable(),
});
export const sesionSchema = z.object({ cliente: clienteSchema, cuenta: cuentaSchema });
export const resultadoIniciarSchema = z.union([
  z.object({ paso: z.literal('2fa'), venceEl: fecha }),
  z.object({ paso: z.literal('listo'), cliente: clienteSchema, cuenta: cuentaSchema }),
]);
export const resumenSchema = z.object({
  ...sesionSchema.shape,
  mes: z.object({
    ingresosCentavos: centavos,
    ingresosCantidad: z.number().int(),
    egresosCentavos: centavos,
    egresosCantidad: z.number().int(),
  }),
  ultimos: z.array(movimientoSchema),
});
export const contactoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  apodo: z.string().nullable(),
  alias: z.string().nullable(),
  cvu: z.string(),
  entidad: z.string(),
  cantidadTransferencias: z.number().int(),
});
export const destinoSchema = z.object({
  nombre: z.string(),
  cuit: z.string(),
  entidad: z.string(),
  cvu: z.string(),
  alias: z.string().nullable(),
});
export const cotizacionTransferenciaSchema = z.object({
  montoCentavos: centavos.positive(),
  comisionCentavos: centavos.nonnegative(),
  totalCentavos: centavos.positive(),
});
export const pedidoSchema = z.object({
  id: z.string(),
  montoCentavos: centavos,
  motivo: z.string(),
  url: z.string(),
  qr: z.string(),
  venceEl: fecha,
  estado: z.enum(['vigente', 'pagado', 'vencido', 'anulado']),
  creadoEl: fecha,
});
export const reclamoSchema = z.object({
  id: z.string(),
  numero: z.string(),
  ingresadoEl: fecha,
  categoria: z.string(),
  asunto: z.string(),
  detalle: z.string(),
  movimientoId: z.string().nullable(),
  estado: z.enum(['ingresado', 'en_analisis', 'respondido', 'cerrado']),
  plazoRespuesta: fecha,
  respuesta: z.string().nullable(),
  respondidoEl: fecha.nullable(),
});
export const seguridadSchema = z.object({
  segundoFactor: z.object({ activo: z.boolean(), metodo: z.literal('app_de_codigos') }),
  avisosActivos: z.boolean(),
  contrasenaCambiadaEl: fecha,
  dispositivos: z.array(
    z.object({
      id: z.string(),
      descripcion: z.string(),
      plataforma: z.enum(['android', 'ios', 'web']),
      confiable: z.boolean(),
      actual: z.boolean(),
      ultimoAcceso: fecha,
      pais: z.string().nullable(),
    }),
  ),
});
export const destinoQrSchema = z.object({
  comercio: z.string(),
  montoCentavos: centavos,
  motivo: z.string(),
  codigo: z.string(),
});
export const pedidoNumeroSchema = z.object({ numero: z.string() });
export const paginaSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), siguiente: z.string().nullable() });
