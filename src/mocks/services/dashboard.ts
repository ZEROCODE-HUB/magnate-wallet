import type { MobileServices } from '../../shared/services/contract';
import { currentSession, db, requireSignedIn, respond } from '../runtime';

export const mockDashboard: Pick<MobileServices, 'inicio'> = {
  inicio: {
    resumen: () =>
      respond(() => {
        requireSignedIn();
        const month = new Date().toISOString().slice(0, 7);
        const monthMovements = db().movements.filter(
          (item) =>
            item.fecha.slice(0, 7) === month &&
            item.estado !== 'rechazada' &&
            item.estado !== 'revertida',
        );
        const incoming = monthMovements.filter((item) => item.montoCentavos > 0);
        const outgoing = monthMovements.filter((item) => item.montoCentavos < 0);
        return {
          ...currentSession(),
          mes: {
            ingresosCentavos: incoming.reduce((sum, item) => sum + item.montoCentavos, 0),
            ingresosCantidad: incoming.length,
            egresosCentavos: outgoing.reduce((sum, item) => sum + Math.abs(item.montoCentavos), 0),
            egresosCantidad: outgoing.length,
          },
          ultimos: db().movements.slice(0, 4),
        };
      }),
  },
};
