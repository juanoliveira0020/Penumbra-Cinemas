import { useIsPresent } from 'framer-motion';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { occupiedSeats } from '../services/seatService';
import { isOnSale } from '../services/sessionService';
import { useBooking } from '../store/bookingStore';
import { useBuyer } from '../store/buyerStore';
import { useOrders } from '../store/orderStore';
import { useUi } from '../store/uiStore';
import { isProofComplete } from '../utils/pricing';
import { validateBuyer } from '../utils/validation';
import { useCheckout } from './useCheckout';

export type Requirement = 'session' | 'seats' | 'tickets' | 'buyer';
const level: Record<Requirement, number> = { session: 0, seats: 1, tickets: 2, buyer: 3 };

/** Impede pular etapas e revalida sessão e assentos a cada tela. */
export function useFlowGuard(requirement: Requirement) {
  const checkout = useCheckout();
  const present = useIsPresent();
  const navigate = useNavigate();
  const proofs = useBooking((s) => s.proofs);
  const halfCount = useBooking((s) => s.halfCount);
  const buyer = useBuyer((s) => s.buyer);
  const orders = useOrders((s) => s.orders);
  const placing = useBooking((s) => s.placing);
  const { session, seats } = checkout;

  const closed = session ? !isOnSale(session) : false;
  const need = level[requirement];
  const taken = session && !placing ? seats.filter((s) => occupiedSeats(session, orders).has(s.id)).map((s) => s.id) : [];

  let redirect: string | null = null;
  if (placing) redirect = null;
  else if (!session || closed) redirect = '/ingressos';
  else if (need >= 1 && (seats.length === 0 || taken.length > 0)) redirect = '/comprar/assentos';
  else if (need >= 2 && proofs.slice(0, halfCount).some((p) => !isProofComplete(p))) redirect = '/comprar/ingressos';
  else if (need >= 3 && Object.keys(validateBuyer(buyer)).length > 0) redirect = '/comprar/dados';

  const takenKey = taken.join(',');
  useEffect(() => {
    if (!present) return;
    const { notify } = useUi.getState();
    if (takenKey) {
      const booking = useBooking.getState();
      booking.setSeats(booking.seats.filter((id) => !takenKey.split(',').includes(id)));
      notify(`O assento ${takenKey} acabou de ser vendido. Escolha outro.`, 'error');
    }
    if (closed) {
      useBooking.getState().reset();
      notify('As vendas desta sessão encerraram. Escolha outro horário.', 'error');
    }
    if (redirect) navigate(redirect, { replace: true });
  }, [present, redirect, closed, takenKey, navigate]);

  return { ...checkout, ready: redirect === null };
}
