import type { MobileServices } from '../../shared/services/contract';
import { ServiceError } from '../../shared/services/service-error';
import { db, paged, requireSignedIn, respond } from '../runtime';

export const mockMovements: Pick<MobileServices, 'movimientos'> = {
  movimientos: {
    listar: (filters, cursor) =>
      respond(() => {
        requireSignedIn();
        const search = filters.texto?.toLocaleLowerCase('es-AR');
        const list = db().movements.filter(
          (item) =>
            (!search ||
              `${item.contraparte.nombre} ${item.contraparte.entidad} ${item.numero} ${item.motivo ?? ''}`
                .toLocaleLowerCase('es-AR')
                .includes(search)) &&
            (!filters.sentido ||
              (filters.sentido === 'entrada' ? item.montoCentavos > 0 : item.montoCentavos < 0)) &&
            (!filters.estado || item.estado === filters.estado) &&
            (!filters.tipo || item.tipo === filters.tipo),
        );
        return paged(list, cursor);
      }),
    detalle: (id) =>
      respond(() => {
        requireSignedIn();
        const item = [...db().movements, ...db().received].find((movement) => movement.id === id);
        if (!item) throw new ServiceError('No encontramos ese movimiento.', 'no_encontrado');
        return item;
      }),
  },
};
