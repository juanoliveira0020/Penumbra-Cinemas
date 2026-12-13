import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { perTab } from '../services/storage';
import type { Buyer } from '../types';

interface BuyerState {
  buyer: Buyer;
  setBuyer: (patch: Partial<Buyer>) => void;
  clear: () => void;
}

const empty: Buyer = { name: '', cpf: '', email: '', phone: '' };

/** Dados do comprador ficam apenas enquanto a aba estiver aberta. */
export const useBuyer = create<BuyerState>()(
  persist(
    (set) => ({
      buyer: empty,
      setBuyer: (patch) => set((s) => ({ buyer: { ...s.buyer, ...patch } })),
      clear: () => set({ buyer: empty }),
    }),
    { name: 'penumbra:comprador', storage: perTab },
  ),
);
