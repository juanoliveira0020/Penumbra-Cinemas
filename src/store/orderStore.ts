import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sampleOrder } from '../services/orderService';
import { persistent } from '../services/storage';
import type { Order } from '../types';

interface OrderState {
  orders: Order[];
  add: (order: Order) => void;
  cancel: (id: string) => void;
  restore: () => void;
}

export const useOrders = create<OrderState>()(
  persist(
    (set) => ({
      orders: [sampleOrder()],
      add: (order) => set((s) => ({ orders: [order, ...s.orders.filter((o) => o.id !== order.id)] })),
      cancel: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, cancelledAt: new Date().toISOString() } : o)) })),
      restore: () => set({ orders: [sampleOrder()] }),
    }),
    { name: 'penumbra:pedidos', storage: persistent },
  ),
);

// Mantém abas diferentes em sincronia, para não vender o mesmo assento duas vezes neste navegador.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'penumbra:pedidos') void useOrders.persist.rehydrate();
  });
}
