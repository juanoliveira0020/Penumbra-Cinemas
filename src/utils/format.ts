import { parseDate } from './date';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (value: number): string => brl.format(value);

export const duration = (minutes: number): string => `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;

export const clock = (time: string): string => time.replace(':', 'h');

export const longDate = (iso: string): string =>
  parseDate(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export const shortDate = (iso: string): string =>
  parseDate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
