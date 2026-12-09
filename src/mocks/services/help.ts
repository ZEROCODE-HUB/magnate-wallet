import type { MobileServices } from '../../shared/services/contract';
import { ServiceError } from '../../shared/services/service-error';
import { db, now, requireSignedIn, respond } from '../runtime';

export const mockHelp: Pick<MobileServices, 'ayuda'> = {
  ayuda: {
    reclamos: () =>
      respond(() => {
        requireSignedIn();
        return db().claims;
      }),
    reclamo: (id) =>
      respond(() => {
        requireSignedIn();
        const claim = db().claims.find((item) => item.id === id);
        if (!claim) throw new ServiceError('No encontramos el reclamo.', 'no_encontrado');
        return claim;
      }),
    crearReclamo: (data) =>
      respond(() => {
        requireSignedIn();
        if (!data.categoria || data.mensaje.trim().length < 15)
          throw new ServiceError(
            'Elegí un motivo y contanos qué pasó en al menos 15 caracteres.',
            'validacion',
          );
        const number = db().counter++;
        const claim = {
          id: `reclamo-${number}`,
          numero: `REC-${number}`,
          ingresadoEl: now(),
          categoria: data.categoria,
          asunto: data.categoria,
          detalle: data.mensaje.trim(),
          movimientoId: data.movimientoId ?? null,
          estado: 'ingresado' as const,
          plazoRespuesta: new Date(Date.now() + 10 * 86_400_000).toISOString(),
          respuesta: null,
          respondidoEl: null,
        };
        db().claims.unshift(claim);
        return claim;
      }),
  },
};
