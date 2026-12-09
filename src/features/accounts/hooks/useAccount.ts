import { useQuery } from '@tanstack/react-query';
import { accountsService } from '../services/accounts.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useAccount = () =>
  useQuery({ queryKey: queryKeys.account, queryFn: accountsService.activa });
