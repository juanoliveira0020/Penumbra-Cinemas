import { useMemo } from 'react';
import { findCinema, findConcession, findMovie, findRoom } from '../services/catalogService';
import { layoutFor, selectedSeats } from '../services/seatService';
import { findSession } from '../services/sessionService';
import { useBooking } from '../store/bookingStore';
import { computeTotals, ticketLines } from '../utils/pricing';

/** Tudo o que deriva da reserva em andamento: sessão, assentos e valores. */
export function useCheckout() {
  const sessionId = useBooking((s) => s.sessionId);
  const seatIds = useBooking((s) => s.seats);
  const halfCount = useBooking((s) => s.halfCount);
  const cart = useBooking((s) => s.cart);
  const coupon = useBooking((s) => s.coupon);

  return useMemo(() => {
    const session = findSession(sessionId);
    const movie = findMovie(session?.movieId);
    const cinema = findCinema(session?.cinemaId);
    const room = session ? findRoom(session.cinemaId, session.roomId) : undefined;
    const layout = session ? layoutFor(session) : undefined;
    const seats = layout ? selectedSeats(layout, seatIds) : [];
    const lines = session ? ticketLines(seats, halfCount, session.price) : [];
    const items = Object.entries(cart).flatMap(([id, qty]) => {
      const product = findConcession(id);
      return product && qty > 0 ? [{ product, qty }] : [];
    });
    return { session, movie, cinema, room, layout, seats, lines, items, totals: computeTotals(lines, items, coupon), coupon };
  }, [sessionId, seatIds, halfCount, cart, coupon]);
}
