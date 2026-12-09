import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { securityService } from '../services/security.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useSecurity = () =>
  useQuery({ queryKey: queryKeys.security, queryFn: securityService.configuracion });
export function useSecurityMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (action: { type: 'alerts' | 'biometric'; value: boolean }) =>
      action.type === 'alerts'
        ? securityService.cambiarAvisos(action.value)
        : securityService.cambiarBiometria(action.value),
    onSuccess: (value) => client.setQueryData(queryKeys.security, value),
  });
}
