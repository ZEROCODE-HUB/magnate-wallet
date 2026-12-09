import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import { useSessionStore } from '../../../stores/session.store';
import { clearAuthenticatedState } from '../../../shared/services/session-cleanup';
export function useSignIn() {
  const setPending = useSessionStore((state) => state.setPending);
  const signIn = useSessionStore((state) => state.signIn);
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.iniciar(email, password),
    onSuccess: (result) => {
      if (result.paso === '2fa') setPending();
      else signIn({ cliente: result.cliente, cuenta: result.cuenta });
    },
  });
}
export function useVerifyCode() {
  const signIn = useSessionStore((state) => state.signIn);
  return useMutation({
    mutationFn: (code: string) => authService.verificar(code),
    onSuccess: signIn,
  });
}
export function useSignOut() {
  return useMutation({
    mutationFn: authService.cerrar,
    onSuccess: clearAuthenticatedState,
  });
}
export function useRecoverAccess() {
  return useMutation({ mutationFn: (email: string) => authService.recuperar(email) });
}
