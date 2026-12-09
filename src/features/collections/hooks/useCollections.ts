import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { collectionsService } from '../services/collections.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useCollections = () =>
  useQuery({ queryKey: queryKeys.requests, queryFn: collectionsService.pedidos });
export const useOwnQr = () =>
  useQuery({ queryKey: ['own-qr'], queryFn: collectionsService.qrDeLaCuenta });

export const useReceivedPayments = () =>
  useInfiniteQuery({
    queryKey: queryKeys.receivedPayments,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => collectionsService.recibidos(pageParam),
    getNextPageParam: (page) => page.siguiente ?? undefined,
  });
