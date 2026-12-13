const pad = (n: number) => String(n).padStart(2, '0');

export const toISODate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseDate(iso: string, time = '00:00'): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, h ?? 0, min ?? 0);
}

export function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

export const upcomingDates = (count = 7, now = new Date()): string[] =>
  Array.from({ length: count }, (_, i) => toISODate(addDays(now, i)));

export function relativeDay(iso: string, now = new Date()): string {
  if (iso === toISODate(now)) return 'Hoje';
  if (iso === toISODate(addDays(now, 1))) return 'Amanhã';
  const label = parseDate(iso).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  return label.charAt(0).toUpperCase() + label.slice(1);
}
