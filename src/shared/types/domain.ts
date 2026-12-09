export type Centavos = number;
export type Fecha = string;
export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  documento: string;
  verificado: boolean;
}
export type EstadoCuenta = 'activa' | 'restringida_debitos' | 'restringida_total' | 'cerrada';
export interface Cuenta {
  id: string;
  titular: string;
  alias: string;
  cvu: string;
  estado: EstadoCuenta;
  disponibleCentavos: Centavos;
  pendienteCentavos: Centavos;
  /** Extensión de la demo; la API actual todavía no separa ingresos en revisión. */
  ingresoEnRevisionCentavos?: Centavos;
  limites: {
    porOperacionCentavos: Centavos;
    diarioCentavos: Centavos;
    mensualCentavos: Centavos;
    usadoMesCentavos: Centavos;
    renuevaEl: Fecha;
  };
}
export type TipoMovimiento =
  | 'transferencia_entrante'
  | 'transferencia_saliente'
  | 'transferencia_interna'
  | 'pago_qr'
  | 'cobro_qr'
  | 'comision'
  | 'ajuste'
  | 'devolucion'
  | 'reversion'
  | 'retiro_comisiones';
export type EstadoMovimiento =
  'pendiente' | 'en_revision' | 'ejecutada' | 'rechazada' | 'revertida' | 'programada';
export interface Movimiento {
  id: string;
  numero: string;
  fecha: Fecha;
  tipo: TipoMovimiento;
  estado: EstadoMovimiento;
  montoCentavos: Centavos;
  comisionCentavos: Centavos;
  saldoPosteriorCentavos: Centavos | null;
  contraparte: { nombre: string; entidad: string | null; cuentaFinal: string | null };
  motivo: string | null;
  referenciaRed: string | null;
  motivoRechazo: string | null;
}
export interface Contacto {
  id: string;
  nombre: string;
  apodo: string | null;
  alias: string | null;
  cvu: string;
  entidad: string;
  cantidadTransferencias: number;
}
export type EstadoPedido = 'vigente' | 'pagado' | 'vencido' | 'anulado';
export interface PedidoDePago {
  id: string;
  montoCentavos: Centavos;
  motivo: string;
  url: string;
  qr: string;
  venceEl: Fecha;
  estado: EstadoPedido;
  creadoEl: Fecha;
}
export type EstadoReclamo = 'ingresado' | 'en_analisis' | 'respondido' | 'cerrado';
export interface Reclamo {
  id: string;
  numero: string;
  ingresadoEl: Fecha;
  categoria: string;
  asunto: string;
  detalle: string;
  movimientoId: string | null;
  estado: EstadoReclamo;
  plazoRespuesta: Fecha;
  respuesta: string | null;
  respondidoEl: Fecha | null;
}
export type Plataforma = 'android' | 'ios' | 'web';
export interface Dispositivo {
  id: string;
  descripcion: string;
  plataforma: Plataforma;
  confiable: boolean;
  actual: boolean;
  ultimoAcceso: Fecha;
  pais: string | null;
}
export interface Seguridad {
  segundoFactor: { activo: boolean; metodo: 'app_de_codigos' };
  avisosActivos: boolean;
  biometriaActiva: boolean;
  contrasenaCambiadaEl: Fecha;
  dispositivos: Dispositivo[];
}
export type EstadoSolicitudLimite = 'ingresada' | 'en_revision' | 'aprobada' | 'rechazada';
export interface SolicitudAumentoLimite {
  numero: string;
  solicitadaEl: Fecha;
  ingresoMensualCentavos: Centavos;
  comentario: string | null;
  estado: EstadoSolicitudLimite;
  resueltaEl: Fecha | null;
}
export interface Sesion {
  cliente: Cliente;
  cuenta: Cuenta;
}
export type ResultadoIniciar = { paso: '2fa'; venceEl: Fecha } | ({ paso: 'listo' } & Sesion);
export interface ResumenInicio extends Sesion {
  mes: {
    ingresosCentavos: Centavos;
    ingresosCantidad: number;
    egresosCentavos: Centavos;
    egresosCantidad: number;
  };
  ultimos: Movimiento[];
}
export interface FiltrosMovimientos {
  texto?: string;
  sentido?: 'entrada' | 'salida';
  tipo?: TipoMovimiento;
  estado?: EstadoMovimiento;
  desde?: string;
  hasta?: string;
}
export interface Pagina<T> {
  items: T[];
  siguiente: string | null;
}
export interface DestinoConsultado {
  nombre: string;
  cuit: string;
  entidad: string;
  cvu: string;
  alias: string | null;
}
export interface TransferenciaDraft {
  contactoId?: string;
  aliasOCvu: string;
  destino?: DestinoConsultado;
  montoCentavos: number;
  motivo: string;
  idempotencia: string;
}
