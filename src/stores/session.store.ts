import { create } from 'zustand';
import type { Sesion } from '../shared/types/domain';
interface SessionState {
  authenticated: boolean;
  pendingTwoFactor: boolean;
  session: Sesion | null;
  setPending: () => void;
  signIn: (session: Sesion) => void;
  signOut: () => void;
}
export const useSessionStore = create<SessionState>((set) => ({
  authenticated: false,
  pendingTwoFactor: false,
  session: null,
  setPending: () => set({ pendingTwoFactor: true }),
  signIn: (session) => set({ authenticated: true, pendingTwoFactor: false, session }),
  signOut: () => set({ authenticated: false, pendingTwoFactor: false, session: null }),
}));
