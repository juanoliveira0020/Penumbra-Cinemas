import type { Buyer, Order, OrderStatus, PaymentMethod, Session } from '../types';
import { addDays, parseDate, toISODate } from '../utils/date';
import { computeTotals, ticketLines, type TicketLine } from '../utils/pricing';
import { code } from '../utils/random';
import { hideCpf } from '../utils/validation';
import { findCinema, findConcession, findMovie, findRoom } from './catalogService';
import { seatLayout, selectedSeats } from './seatService';

export function sessionSnapshot(session: Session): Order['session'] {
  const movie = findMovie(session.movieId)!;
  const cinema = findCinema(session.cinemaId)!;
  const room = findRoom(session.cinemaId, session.roomId)!;
  return {
    movieId: movie.id, movieTitle: movie.title, duration: movie.duration, rating: movie.rating,
    cinemaId: cinema.id, cinemaName: cinema.name,
    cinemaAddress: `${cinema.address}, ${cinema.neighborhood}, ${cinema.city}`,
    roomName: room.name, date: session.date, time: session.time, format: session.format, language: session.language,
  };
}

export const paymentLabel: Record<PaymentMethod, string> = {
  pix: 'PIX demonstrativo', credit: 'Crédito demonstrativo', debit: 'Débito demonstrativo',
};

export function buildOrder(input: {
  session: Session;
  lines: TicketLine[];
  cart: Record<string, number>;
  coupon: string | null;
  buyer: Buyer;
  method: PaymentMethod;
}): Order {
  const items = Object.entries(input.cart)
    .filter(([, qty]) => qty > 0)
    .flatMap(([id, qty]) => {
      const product = findConcession(id);
      return product ? [{ product, qty }] : [];
    });
  return {
    id: `PNB-${code(6)}`,
    createdAt: new Date().toISOString(),
    sessionId: input.session.id,
    session: sessionSnapshot(input.session),
    seats: input.lines.map((l) => ({ id: l.seat.id, kind: l.seat.kind, ticket: l.ticket, price: l.price + l.surcharge })),
    concessions: items.map((i) => ({ id: i.product.id, name: i.product.name, qty: i.qty, unit: i.product.price })),
    totals: computeTotals(input.lines, items, input.coupon),
    payment: { method: input.method, label: paymentLabel[input.method] },
    buyer: {
      name: input.buyer.name.trim(), email: input.buyer.email.trim(),
      cpfMasked: hideCpf(input.buyer.cpf), phone: input.buyer.phone,
    },
  };
}

export function orderStatus(order: Order, now = new Date()): OrderStatus {
  if (order.cancelledAt) return 'Cancelado';
  const end = parseDate(order.session.date, order.session.time).getTime() + order.session.duration * 60_000;
  return now.getTime() > end ? 'Utilizado' : 'Confirmado';
}

export const canCancel = (order: Order, now = new Date()): boolean =>
  !order.cancelledAt && parseDate(order.session.date, order.session.time).getTime() - now.getTime() > 2 * 3_600_000;

/** Conteúdo do QR: identifica o pedido, sem dados pessoais. */
export const qrPayload = (order: Order): string =>
  `PENUMBRA-DEMO|${order.id}|${order.session.date} ${order.session.time}|${order.seats.map((s) => s.id).join(',')}`;

/** Um pedido antigo para que o histórico não comece vazio. */
export function sampleOrder(): Order {
  const layout = seatLayout('padrao');
  const lines = ticketLines(selectedSeats(layout, ['E6', 'E7']), 0, 36);
  const date = toISODate(addDays(new Date(), -18));
  return {
    id: 'PNB-EXEMPLO',
    createdAt: parseDate(date, '12:00').toISOString(),
    sessionId: `jardins~${date}~s2~2`,
    session: {
      movieId: 'cartas-de-inverno', movieTitle: 'Cartas de Inverno', duration: 112, rating: '12',
      cinemaId: 'jardins', cinemaName: 'Penumbra Jardins', cinemaAddress: 'Alameda das Lanternas, 240, Jardins, São Paulo',
      roomName: 'Sala 2 · Nogueira', date, time: '19:00', format: '2D', language: 'Legendado',
    },
    seats: lines.map((l) => ({ id: l.seat.id, kind: l.seat.kind, ticket: l.ticket, price: l.price + l.surcharge })),
    concessions: [],
    totals: computeTotals(lines, [], null),
    payment: { method: 'pix', label: paymentLabel.pix },
    buyer: { name: 'Visitante Penumbra', email: 'visitante@exemplo.com', cpfMasked: '***.444.777-**', phone: '(11) 90000-0000' },
    sample: true,
  };
}
