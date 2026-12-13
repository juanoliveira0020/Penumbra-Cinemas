import type { Order, RoomKind, Seat, SeatKind, SeatLayout, Session } from '../types';
import { MAX_SEATS } from '../utils/pricing';
import { unit } from '../utils/random';
import { findRoom } from './catalogService';

interface Plan {
  rows: string[];
  /** Blocos de assentos separados por corredores. */
  blocks: number[];
  kind: (row: string, number: number) => SeatKind;
}

const plans: Record<RoomKind, Plan> = {
  grande: {
    rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
    blocks: [3, 8, 3],
    kind: (row, n) => (row === 'E' && (n <= 2 || n >= 13) ? 'accessible' : row === 'I' ? 'couple' : ['F', 'G'].includes(row) && n >= 4 && n <= 11 ? 'premium' : 'standard'),
  },
  padrao: {
    rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    blocks: [2, 8, 2],
    kind: (row, n) => (row === 'D' && (n <= 2 || n >= 11) ? 'accessible' : row === 'H' ? 'couple' : ['E', 'F'].includes(row) && n >= 3 && n <= 10 ? 'premium' : 'standard'),
  },
  vip: {
    rows: ['A', 'B', 'C', 'D', 'E'],
    blocks: [2, 2, 2, 2],
    kind: (row, n) => (row === 'A' && n <= 2 ? 'accessible' : 'vip'),
  },
};

export function seatLayout(kind: RoomKind): SeatLayout {
  const plan = plans[kind];
  const columns = plan.blocks.reduce((a, b) => a + b, 0) + plan.blocks.length - 1;
  const rows = plan.rows.map((row) => {
    const seats: Seat[] = [];
    let number = 0;
    let col = 1;
    plan.blocks.forEach((size) => {
      for (let i = 0; i < size; i++) {
        number += 1;
        const seatKind = plan.kind(row, number);
        const seat: Seat = { id: `${row}${number}`, row, number, kind: seatKind, col };
        if (seatKind === 'couple') seat.pairId = `${row}${number % 2 === 1 ? number + 1 : number - 1}`;
        seats.push(seat);
        col += 1;
      }
      col += 1; // corredor
    });
    return { label: row, seats };
  });
  return { kind, columns, rows };
}

export function layoutFor(session: Session): SeatLayout {
  return seatLayout(findRoom(session.cinemaId, session.roomId)?.kind ?? 'padrao');
}

export const flatSeats = (layout: SeatLayout): Seat[] => layout.rows.flatMap((r) => r.seats);

/** Ocupação simulada somada aos assentos já comprados neste navegador. */
export function occupiedSeats(session: Session, orders: Order[]): Set<string> {
  const load = 0.14 + unit(session.id) * 0.3;
  const occupied = new Set<string>();
  for (const seat of flatSeats(layoutFor(session))) {
    const key = seat.pairId ? [seat.id, seat.pairId].sort().join('+') : seat.id;
    const threshold = seat.kind === 'accessible' ? load * 0.3 : load;
    if (unit(`${session.id}|${key}`) < threshold) occupied.add(seat.id);
  }
  for (const order of orders) {
    if (order.sessionId === session.id && !order.cancelledAt) order.seats.forEach((s) => occupied.add(s.id));
  }
  return occupied;
}

export interface ToggleResult {
  seats: string[];
  error?: string;
}

/** Regra de seleção: sem indisponíveis, sem duplicatas, namoradeira em par, limite por pedido. */
export function toggleSeat(layout: SeatLayout, occupied: Set<string>, selected: string[], seatId: string): ToggleResult {
  const seat = flatSeats(layout).find((s) => s.id === seatId);
  if (!seat) return { seats: selected, error: 'Este assento não existe nesta sala.' };
  const group = seat.pairId ? [seat.id, seat.pairId] : [seat.id];

  if (selected.includes(seat.id)) return { seats: selected.filter((id) => !group.includes(id)) };
  if (group.some((id) => occupied.has(id))) return { seats: selected, error: `O assento ${seat.id} já está ocupado.` };
  const next = [...new Set([...selected, ...group])];
  if (next.length > MAX_SEATS) return { seats: selected, error: `O limite é de ${MAX_SEATS} assentos por pedido.` };
  return { seats: sortSeats(layout, next) };
}

export function sortSeats(layout: SeatLayout, ids: string[]): string[] {
  return flatSeats(layout).filter((s) => ids.includes(s.id)).map((s) => s.id);
}

export function selectedSeats(layout: SeatLayout, ids: string[]): Seat[] {
  return flatSeats(layout).filter((s) => ids.includes(s.id));
}
