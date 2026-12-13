import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistent } from '../services/storage';
import type { HalfProof } from '../types';
import { HOLD_MINUTES } from '../utils/pricing';

const emptyProof: HalfProof = { category: '', document: '', validated: false };

interface BookingState {
  sessionId: string | null;
  seats: string[];
  halfCount: number;
  proofs: HalfProof[];
  cart: Record<string, number>;
  coupon: string | null;
  holdExpiresAt: number | null;
  /** Pedido sendo emitido: os assentos passam a constar como vendidos e a guarda não deve reagir. */
  placing: boolean;
  startSession: (sessionId: string) => void;
  setSeats: (seats: string[]) => void;
  setHalfCount: (count: number) => void;
  setProof: (index: number, proof: Partial<HalfProof>) => void;
  setQty: (productId: string, qty: number) => void;
  setCoupon: (coupon: string | null) => void;
  releaseSeats: () => void;
  reset: () => void;
}

const initial = {
  sessionId: null as string | null,
  seats: [] as string[],
  halfCount: 0,
  proofs: [] as HalfProof[],
  cart: {} as Record<string, number>,
  coupon: null as string | null,
  holdExpiresAt: null as number | null,
  placing: false,
};

const resize = (proofs: HalfProof[], size: number): HalfProof[] =>
  Array.from({ length: size }, (_, i) => proofs[i] ?? emptyProof);

export const useBooking = create<BookingState>()(
  persist(
    (set) => ({
      ...initial,
      startSession: (sessionId) =>
        set((s) => (s.sessionId === sessionId ? {} : { ...initial, sessionId })),
      setSeats: (seats) =>
        set((s) => {
          const halfCount = Math.min(s.halfCount, seats.length);
          return {
            seats,
            halfCount,
            proofs: resize(s.proofs, halfCount),
            holdExpiresAt: seats.length === 0 ? null : (s.holdExpiresAt ?? Date.now() + HOLD_MINUTES * 60_000),
          };
        }),
      setHalfCount: (count) =>
        set((s) => {
          const halfCount = Math.max(0, Math.min(count, s.seats.length));
          return { halfCount, proofs: resize(s.proofs, halfCount) };
        }),
      setProof: (index, proof) =>
        set((s) => ({ proofs: s.proofs.map((p, i) => (i === index ? { ...p, ...proof } : p)) })),
      setQty: (productId, qty) =>
        set((s) => {
          const cart = { ...s.cart };
          if (qty <= 0) delete cart[productId];
          else cart[productId] = Math.min(qty, 20);
          return { cart };
        }),
      setCoupon: (coupon) => set({ coupon }),
      releaseSeats: () => set({ seats: [], halfCount: 0, proofs: [], holdExpiresAt: null }),
      reset: () => set(initial),
    }),
    {
      name: 'penumbra:reserva',
      storage: persistent,
      // o número do comprovante de meia não vai para o armazenamento
      partialize: (s) => ({
        sessionId: s.sessionId, seats: s.seats, halfCount: s.halfCount, cart: s.cart, coupon: s.coupon,
        holdExpiresAt: s.holdExpiresAt, proofs: s.proofs.map((p) => ({ ...p, document: '' })),
      }),
    },
  ),
);
