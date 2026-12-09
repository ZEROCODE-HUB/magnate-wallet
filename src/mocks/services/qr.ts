import type { MobileServices } from '../../shared/services/contract';
import type { Movimiento } from '../../shared/types/domain';
import { getScenario } from '../scenarios';
import { ServiceError } from '../../shared/services/service-error';
import { dailyDebits, db, nextMovement, requireSignedIn, respond } from '../runtime';

export const mockQr: Pick<MobileServices, 'qr'> = {
  qr: {
    resolver: (contents) =>
      respond(() => {
        requireSignedIn();
        const normalized = contents.trim().toLowerCase();
        if (normalized.includes('expired') || normalized.includes('vencido'))
          throw new ServiceError(
            'Este QR venció. Pedile al comercio que genere uno nuevo.',
            'conflicto',
          );
        if (normalized !== 'magnate://pagar/demo')
          throw new ServiceError('Este QR no es válido para la demostración.', 'destino_invalido');
        return {
          comercio: 'Bar La Esquina',
          montoCentavos: 385000,
          motivo: 'Consumo',
          codigo: 'QR-DEMO-3850',
        };
      }),
    pagar: (data) =>
      respond(() => {
        requireSignedIn();
        const old = db().idempotency.get(data.idempotencia);
        if (old) return old as Movimiento;
        if (data.montoCentavos > db().account.disponibleCentavos)
          throw new ServiceError('El monto supera tu saldo disponible.', 'saldo_insuficiente');
        if (db().account.estado !== 'activa')
          throw new ServiceError('Tu cuenta tiene restringidos los débitos.', 'cuenta_restringida');
        if (!Number.isInteger(data.montoCentavos) || data.montoCentavos <= 0)
          throw new ServiceError('El monto del QR no es válido.', 'validacion');
        const account = db().account;
        if (
          data.montoCentavos > account.limites.porOperacionCentavos ||
          dailyDebits() + data.montoCentavos > account.limites.diarioCentavos ||
          account.limites.usadoMesCentavos + data.montoCentavos > account.limites.mensualCentavos
        )
          throw new ServiceError('El pago supera tu límite disponible.', 'limite_superado');
        if (data.montoCentavos > account.disponibleCentavos)
          throw new ServiceError('El monto supera tu saldo disponible.', 'saldo_insuficiente');
        const scenario = getScenario();
        const status =
          scenario === 'failure' ? 'rechazada' : scenario === 'pending' ? 'pendiente' : 'ejecutada';
        if (status !== 'rechazada') {
          account.disponibleCentavos -= data.montoCentavos;
          account.limites.usadoMesCentavos += data.montoCentavos;
        }
        if (status === 'pendiente') account.pendienteCentavos += data.montoCentavos;
        const item = nextMovement({
          tipo: 'pago_qr',
          estado: status,
          montoCentavos: -data.montoCentavos,
          comisionCentavos: 0,
          saldoPosteriorCentavos: status === 'ejecutada' ? db().account.disponibleCentavos : null,
          contraparte: { nombre: data.comercio, entidad: 'Pago con QR', cuentaFinal: null },
          motivo: data.motivo ?? 'Consumo',
          referenciaRed: status === 'ejecutada' ? `QR-${db().counter}` : null,
          motivoRechazo:
            status === 'rechazada' ? 'El pago no fue aceptado. No se debitó tu saldo.' : null,
        });
        db().movements.unshift(item);
        db().idempotency.set(data.idempotencia, item);
        if (scenario === 'timeout')
          throw new ServiceError(
            'No pudimos confirmar el resultado. Reintentá este mismo pago para consultar su estado sin duplicarlo.',
            'timeout',
          );
        return item;
      }),
  },
};
