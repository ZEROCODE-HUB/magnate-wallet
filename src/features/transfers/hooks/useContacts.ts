import { useQuery } from '@tanstack/react-query';
import { transfersService } from '../services/transfers.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useContacts = () =>
  useQuery({ queryKey: queryKeys.contacts, queryFn: transfersService.contactos });
