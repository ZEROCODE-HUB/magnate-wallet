import type { MobileServices } from '../../shared/services/contract';
import { getLimitScenario } from '../scenarios';
import { ServiceError } from '../../shared/services/service-error';
import { db, now, requireSignedIn, respond } from '../runtime';

export const mockSecurity: Pick<MobileServices, 'seguridad'> = {
  seguridad: {
    configuracion: () =>
      respond(() => {
        requireSignedIn();
        return db().security;
      }),
    cambiarAvisos: (active) =>
      respond(() => {
        requireSignedIn();
        db().security.avisosActivos = active;
        return db().security;
      }),
    cambiarBiometria: (active) =>
      respond(() => {
        requireSignedIn();
        db().security.biometriaActiva = active;
        return db().security;
      }),
    cerrarSesionDeDispositivo: (id) =>
      respond(() => {
        requireSignedIn();
        const device = db().security.dispositivos.find((entry) => entry.id === id);
        if (!device) throw new ServiceError('No encontramos el dispositivo.', 'no_encontrado');
        if (device.actual)
          throw new ServiceError(
            'No podés cerrar la sesión de este teléfono desde aquí.',
            'validacion',
          );
        db().security.dispositivos = db().security.dispositivos.filter((entry) => entry.id !== id);
        return db().security;
      }),
    pedirAumentoDeLimites: ({ ingresoMensualCentavos, comentario }) =>
      respond(() => {
        requireSignedIn();
        if (ingresoMensualCentavos <= 0)
          throw new ServiceError('Ingresá un monto de ingresos válido.', 'validacion');
        const number = `SOL-${db().counter++}`;
        db().limitRequests.unshift({
          numero: number,
          solicitadaEl: now(),
          ingresoMensualCentavos,
          comentario: comentario?.trim() || null,
          estado: 'ingresada',
          resueltaEl: null,
        });
        return { numero: number };
      }),
    solicitudesDeLimite: () =>
      respond(() => {
        requireSignedIn();
        return db().limitRequests;
      }),
    resolverSolicitudDeLimite: (number) =>
      respond(() => {
        requireSignedIn();
        const item = db().limitRequests.find((request) => request.numero === number);
        if (!item) throw new ServiceError('No encontramos esa solicitud.', 'no_encontrado');
        if (item.estado === 'aprobada' || item.estado === 'rechazada')
          throw new ServiceError('La solicitud ya tiene un resultado.', 'conflicto');
        const outcome = getLimitScenario();
        item.estado =
          outcome === 'pending' ? 'en_revision' : outcome === 'approved' ? 'aprobada' : 'rechazada';
        item.resueltaEl = outcome === 'pending' ? null : now();
        return item;
      }),
    bloquearCuenta: () =>
      respond(() => {
        requireSignedIn();
        db().account.estado = 'restringida_debitos';
        return db().account;
      }),
  },
};
