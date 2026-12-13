import { create } from 'zustand';

interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'error' | 'success';
}

interface UiState {
  toasts: Toast[];
  notify: (message: string, tone?: Toast['tone']) => void;
  dismiss: (id: number) => void;
  /** tira da tela avisos de erro que já foram resolvidos */
  clearErrors: () => void;
}

let next = 1;

export const useUi = create<UiState>()((set, get) => ({
  toasts: [],
  notify: (message, tone = 'info') => {
    if (get().toasts.some((t) => t.message === message)) return;
    const id = next++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, tone }] }));
    setTimeout(() => get().dismiss(id), 4200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clearErrors: () => set((s) => ({ toasts: s.toasts.filter((t) => t.tone !== 'error') })),
}));
