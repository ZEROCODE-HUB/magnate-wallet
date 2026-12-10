import type { MobileServices } from '../../shared/services/contract';
import { getScenario } from '../scenarios';
import type { Movimiento } from '../../shared/types/domain';
import { ServiceError } from '../../shared/services/service-error';
import {
  dailyDebits,
  db,
  findContact,
  nextMovement,
  requireSignedIn,
  resolveDestination,
  respond,
} from '../runtime';

export const mockTransfers: Pick<MobileServices, 'transferencias'> = {
  transferencias: {
    contactos: () =>
      respond(() => {
        requireSignedIn();
        return db().contacts;
      }),
    consultarDestino: (value) =>
      respond(() => {
        requireSignedIn();
        return resolveDestination(value);
      }),
    cotizar: (montoCentavos) =>
      respond(() => {
        requireSignedIn();
        if (!Number.isSafeInteger(montoCentavos) || montoCentavos <= 0)
          throw new ServiceError('Ingresá un monto mayor a cero.', 'validacion');
        return { montoCentavos, comisionCentavos: 0, totalCentavos: montoCentavos };
      }),
    agregarContacto: ({ aliasOCvu, apodo }) =>
      respond(() => {
        requireSignedIn();
        const destination = resolveDestination(aliasOCvu);
        if (db().contacts.some((contact) => contact.cvu === destination.cvu))
          throw new ServiceError('Este contacto ya está guardado.', 'conflicto');
        const contact = {
          id: `contacto-${Date.now()}`,
          nombre: destination.nombre,
          apodo: apodo?.trim() || null,
          alias: destination.alias,
          cvu: destination.cvu,
          entidad: destination.entidad,
          cantidadTransferencias: 0,
        };
        db().contacts.unshift(contact);
        return contact;
      }),
    enviar: (data) =>
      respond(() => {
        requireSignedIn();
        const prior = db().idempotency.get(data.idempotencia);
        if (prior) return prior as Movimiento;
        const contact = findContact(data.contactoId);
        const amount = data.montoCentavos;
        const account = db().account;
        if (!Number.isInteger(amount) || amount <= 0)
          throw new ServiceError('Ingresá un monto mayor a cero.', 'validacion');
        if (account.estado !== 'activa')
          throw new ServiceError(
            'Tu cuenta no puede enviar dinero en este momento.',
            'cuenta_restringida',
          );
        if (amount > account.disponibleCentavos)
          throw new ServiceError('El monto supera tu saldo disponible.', 'saldo_insuficiente');
        if (
          amount > account.limites.porOperacionCentavos ||
          dailyDebits() + amount > account.limites.diarioCentavos ||
          account.limites.usadoMesCentavos + amount > account.limites.mensualCentavos
        )
          throw new ServiceError('El monto supera tu límite disponible.', 'limite_superado');
        const scenario = getScenario();
        const status =
          scenario === 'pending'
            ? 'pendiente'
            : scenario === 'failure'
              ? 'rechazada'
              : amount >= 20000000
                ? 'en_revision'
                : 'ejecutada';
        if (status !== 'rechazada') {
          account.disponibleCentavos -= amount;
          account.limites.usadoMesCentavos += amount;
          contact.cantidadTransferencias += 1;
        }
        if (status === 'pendiente' || status === 'en_revision') account.pendienteCentavos += amount;
        const item = nextMovement({
          tipo: contact.entidad.includes('Magnate')
            ? 'transferencia_interna'
            : 'transferencia_saliente',
          estado: status,
          montoCentavos: -amount,
          comisionCentavos: 0,
          saldoPosteriorCentavos: status === 'ejecutada' ? account.disponibleCentavos : null,
          contraparte: {
            nombre: contact.nombre,
            entidad: contact.entidad,
            cuentaFinal: contact.cvu.slice(-4),
          },
          motivo: data.motivo?.trim() || null,
          referenciaRed: status === 'ejecutada' ? `COE-${db().counter}` : null,
          motivoRechazo:
            status === 'rechazada' ? 'La operación fue rechazada. No se debitó tu saldo.' : null,
        });
        db().movements.unshift(item);
        db().idempotency.set(data.idempotencia, item);
        if (scenario === 'timeout')
          throw new ServiceError(
            'No pudimos confirmar el resultado. Reintentá esta misma operación para consultar su estado sin duplicarla.',
            'timeout',
          );
        return item;
      }),
  },
};
