import type { Concession, HalfProof, PriceLine, Seat, SeatKind, Session, Totals } from '../types';
import { parseDate } from './date';

export const SERVICE_FEE = 3.5;
export const MAX_SEATS = 8;
export const HOLD_MINUTES = 10;

export const seatSurcharge: Record<SeatKind, number> = { standard: 0, accessible: 0, vip: 0, premium: 8, couple: 6 };

export const seatKindLabel: Record<SeatKind, string> = {
  standard: 'Tradicional', premium: 'Premium', couple: 'Namoradeira', accessible: 'Cadeira de rodas', vip: 'VIP reclinável',
};

export const coupons = {
  PRIMEIRASESSAO: { label: '15% nos ingressos', description: 'Cupom PRIMEIRASESSAO' },
  PIPOCA10: { label: 'R$ 10 na bombonière, a partir de R$ 40', description: 'Cupom PIPOCA10' },
} as const;
export type CouponCode = keyof typeof coupons;
export const isCoupon = (value: string): value is CouponCode => Object.prototype.hasOwnProperty.call(coupons, value);

const round = (n: number) => Math.round(n * 100) / 100;

/** Preço da inteira: formato, horário e dia da semana. */
export function basePrice(format: Session['format'], date: string, time: string): number {
  const byFormat = { '2D': 36, '3D': 44, 'Tela Grande': 48, VIP: 72 }[format];
  const day = parseDate(date).getDay();
  let price = byFormat;
  if (Number(time.slice(0, 2)) < 17) price -= 6;
  if (day === 0 || day === 6) price += 4;
  if (day === 3) price = price * 0.7;
  return round(price);
}

export interface TicketLine {
  seat: Seat;
  ticket: 'inteira' | 'meia';
  price: number;
  surcharge: number;
}

/**
 * As meias são aplicadas aos últimos assentos escolhidos, em ordem de fileira,
 * para que a mesma seleção sempre produza o mesmo resultado.
 */
export function ticketLines(seats: Seat[], halfCount: number, price: number): TicketLine[] {
  const half = Math.max(0, Math.min(halfCount, seats.length));
  return seats.map((seat, index) => {
    const ticket = index >= seats.length - half ? 'meia' : 'inteira';
    return { seat, ticket, price: ticket === 'meia' ? round(price / 2) : price, surcharge: seatSurcharge[seat.kind] };
  });
}

export function computeTotals(
  lines: TicketLine[],
  cart: { product: Concession; qty: number }[],
  coupon: string | null,
): Totals {
  const tickets = round(lines.reduce((sum, l) => sum + l.price, 0));
  const seatExtras = round(lines.reduce((sum, l) => sum + l.surcharge, 0));
  const concessions = round(cart.reduce((sum, item) => sum + item.product.price * item.qty, 0));
  const fees = round(lines.length * SERVICE_FEE);
  const discounts: PriceLine[] = [];
  if (coupon === 'PRIMEIRASESSAO' && tickets > 0) discounts.push({ label: coupons.PRIMEIRASESSAO.description, amount: round(tickets * 0.15) });
  if (coupon === 'PIPOCA10' && concessions >= 40) discounts.push({ label: coupons.PIPOCA10.description, amount: 10 });
  const discountTotal = round(discounts.reduce((s, d) => s + d.amount, 0));
  return { tickets, seatExtras, concessions, fees, discounts, discountTotal, total: round(tickets + seatExtras + concessions + fees - discountTotal) };
}

export const isProofComplete = (proof: HalfProof): boolean => proof.category !== '' && proof.validated;
