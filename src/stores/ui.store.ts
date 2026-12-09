import { create } from 'zustand';
import type { TransferenciaDraft } from '../shared/types/domain';
interface UiState {
  transferDraft: TransferenciaDraft | null;
  notice: string | null;
  setDraft: (draft: TransferenciaDraft | null) => void;
  notify: (message: string) => void;
  clearNotice: () => void;
}
export const useUiStore = create<UiState>((set) => ({
  transferDraft: null,
  notice: null,
  setDraft: (transferDraft) => set({ transferDraft }),
  notify: (notice) => set({ notice }),
  clearNotice: () => set({ notice: null }),
}));
