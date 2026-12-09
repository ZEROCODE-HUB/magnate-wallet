import { useQuery } from '@tanstack/react-query';
import { helpService } from '../services/help.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useClaims = () =>
  useQuery({ queryKey: queryKeys.claims, queryFn: helpService.reclamos });
export const useClaim = (id: string) =>
  useQuery({
    queryKey: [...queryKeys.claims, id],
    queryFn: () => helpService.reclamo(id),
    enabled: Boolean(id),
  });
