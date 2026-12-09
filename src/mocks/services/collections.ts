import type { MobileServices } from '../../shared/services/contract';
import { ServiceError } from '../../shared/services/service-error';
import { db, expireRequests, nextMovement, now, paged, requireSignedIn, respond } from '../runtime';

export const mockCollections: Pick<MobileServices, 'cobros'> = {
  cobros: {
    qrDeLaCuenta: () =>
      respond(() => {
        requireSignedIn();
        return { qr: `magnate://cobrar?alias=${db().account.alias}&cvu=${db().account.cvu}` };
      }),
    pedidos: () =>
      respond(() => {
        requireSignedIn();
        expireRequests();
        return db().requests;
      }),
    crearPedido: (data) =>
      respond(() => {
        requireSignedIn();
        const prior = db().idempotency.get(data.idempotencia);
        if (prior) return prior as never;
        if (data.montoCentavos <= 0 || !Number.isInteger(data.montoCentavos))
          throw new ServiceError('Ingresá un monto válido.', 'validacion');
        if (!data.motivo.trim() || data.motivo.length > 140)
          throw new ServiceError('Agregá un concepto para el pedido.', 'validacion');
        const code = Math.random().toString(36).slice(2, 8);
        const url = `magnate://cobrar/${code}`;
        const request = {
          id: `pedido-${code}`,
          montoCentavos: data.montoCentavos,
          motivo: data.motivo.trim(),
          url,
          qr: url,
          venceEl: new Date(Date.now() + 7 * 86_400_000).toISOString(),
          creadoEl: now(),
          estado: 'vigente' as const,
        };
        db().requests.unshift(request);
        db().idempotency.set(data.idempotencia, request);
        return request;
      }),
    anularPedido: (id) =>
      respond(() => {
        requireSignedIn();
        expireRequests();
        const item = db().requests.find((request) => request.id === id);
        if (!item) throw new ServiceError('No encontramos el pedido.', 'no_encontrado');
        if (item.estado !== 'vigente')
          throw new ServiceError('El pedido ya no está vigente.', 'conflicto');
        item.estado = 'anulado';
        return null;
      }),
    recibidos: (cursor) =>
      respond(() => {
        requireSignedIn();
        return paged(db().received, cursor);
      }),
    simularPago: (id) =>
      respond(() => {
        requireSignedIn();
        expireRequests();
        const item = db().requests.find((request) => request.id === id);
        if (!item || item.estado !== 'vigente')
          throw new ServiceError('El pedido ya no está vigente.', 'conflicto');
        item.estado = 'pagado';
        const move = nextMovement({
          tipo: 'cobro_qr',
          estado: 'ejecutada',
          montoCentavos: item.montoCentavos,
          comisionCentavos: 0,
          saldoPosteriorCentavos: db().account.disponibleCentavos + item.montoCentavos,
          contraparte: {
            nombre: 'Cliente de demostración',
            entidad: 'Cuenta de pago',
            cuentaFinal: null,
          },
          motivo: item.motivo,
          referenciaRed: 'QR-DEMO',
          motivoRechazo: null,
        });
        db().account.disponibleCentavos += item.montoCentavos;
        db().movements.unshift(move);
        db().received.unshift(move);
        return move;
      }),
  },
};
