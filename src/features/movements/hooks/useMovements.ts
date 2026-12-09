import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { FiltrosMovimientos } from '../../../shared/types/domain';
import { movementsService } from '../services/movements.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useMovements = (filters: FiltrosMovimientos) =>
  useInfiniteQuery({
    queryKey: [...queryKeys.movements, filters],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => movementsService.listar(filters, pageParam),
    getNextPageParam: (page) => page.siguiente ?? undefined,
  });
export const useMovement = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.movements, id],
    queryFn: () => movementsService.detalle(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.estado;
      return status === 'pendiente' || status === 'en_revision' ? 15_000 : false;
    },
  });
