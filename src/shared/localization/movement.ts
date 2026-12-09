import type { Movimiento } from '../types/domain';
export const movementTitle = (item: Movimiento) => item.contraparte.nombre;
export const movementKind = (item: Movimiento) =>
  ({
    transferencia_entrante: 'Transferencia recibida',
    transferencia_saliente: 'Transferencia enviada',
    transferencia_interna: 'Entre cuentas Magnate',
    pago_qr: 'Pago con QR',
    cobro_qr: 'Cobro con QR',
    comision: 'Comisión',
    ajuste: 'Ajuste',
    devolucion: 'Devolución',
    reversion: 'Reversión',
    retiro_comisiones: 'Retiro',
  })[item.tipo];
