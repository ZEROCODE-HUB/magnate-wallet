import { useMutation, useQueryClient } from '@tanstack/react-query';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
export function useSendTransfer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: services.transferencias.enviar,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.dashboard }),
        client.invalidateQueries({ queryKey: queryKeys.account }),
        client.invalidateQueries({ queryKey: queryKeys.movements }),
        client.invalidateQueries({ queryKey: queryKeys.contacts }),
      ]);
    },
  });
}
