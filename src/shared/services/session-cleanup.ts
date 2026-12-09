import { useSessionStore } from '../../stores/session.store';
import { useUiStore } from '../../stores/ui.store';
import { queryClient } from './query-client';

export function clearAuthenticatedState() {
  useSessionStore.getState().signOut();
  useUiStore.getState().setDraft(null);
  queryClient.clear();
}
