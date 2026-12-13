import { cinemas } from '../data/cinemas';
import { movies } from '../data/movies';
import type { Language, Room, Session } from '../types';
import { parseDate, toISODate, upcomingDates } from '../utils/date';
import { basePrice } from '../utils/pricing';
import { hash } from '../utils/random';

export const SALES_CLOSE_MINUTES = 10;
const SLOTS = ['13:30', '16:10', '18:50', '21:30'];
const OFFSETS = [0, 10, 20, 30];

const nowShowing = movies.filter((m) => m.status === 'now');

function pickLanguage(options: Language[], key: string): Language {
  return options[hash(key) % options.length] ?? 'Legendado';
}

const supports = (room: Room, formats: string[]) => room.formats.filter((f) => formats.includes(f));

/** Grade diária de uma unidade. Determinística: a mesma data gera a mesma grade. */
export function sessionsForDay(cinemaId: string, date: string): Session[] {
  const cinema = cinemas.find((c) => c.id === cinemaId);
  if (!cinema) return [];
  const sessions: Session[] = [];
  let cursor = hash(`${cinemaId}|${date}`) % nowShowing.length;

  SLOTS.forEach((slot, slotIndex) => {
    cinema.rooms.forEach((room, roomIndex) => {
      let movie = nowShowing[cursor % nowShowing.length]!;
      let tries = 0;
      while (supports(room, movie.formats).length === 0 && tries < nowShowing.length) {
        movie = nowShowing[(cursor + ++tries) % nowShowing.length]!;
      }
      cursor += 1;
      const formats = supports(room, movie.formats);
      if (formats.length === 0) return;
      const format = formats[hash(`${date}|${room.id}|${slot}`) % formats.length]!;
      const [h = 0, m = 0] = slot.split(':').map(Number);
      const minutes = h * 60 + m + (OFFSETS[roomIndex] ?? 0);
      const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      sessions.push({
        id: `${cinemaId}~${date}~${room.id}~${slotIndex}`,
        movieId: movie.id, cinemaId, roomId: room.id, date, time, format,
        language: pickLanguage(movie.languages, `${movie.id}|${room.id}|${slot}`),
        price: basePrice(format, date, time),
      });
    });
  });
  return sessions;
}

export function findSession(id: string | null | undefined): Session | undefined {
  if (!id) return undefined;
  const [cinemaId, date] = id.split('~');
  if (!cinemaId || !date || !upcomingDates(14).includes(date)) return undefined;
  return sessionsForDay(cinemaId, date).find((s) => s.id === id);
}

export const isOnSale = (session: Pick<Session, 'date' | 'time'>, now = new Date()): boolean =>
  parseDate(session.date, session.time).getTime() - now.getTime() > SALES_CLOSE_MINUTES * 60_000;

export function movieSessions(movieId: string, cinemaId: string, date: string): Session[] {
  return sessionsForDay(cinemaId, date).filter((s) => s.movieId === movieId).sort((a, b) => a.time.localeCompare(b.time));
}

/** Primeira data com sessão à venda para um filme (em qualquer unidade ou em uma específica). */
export function firstAvailableDate(movieId: string, cinemaId?: string): string {
  const ids = cinemaId ? [cinemaId] : cinemas.map((c) => c.id);
  return upcomingDates(7).find((date) => ids.some((id) => movieSessions(movieId, id, date).some((s) => isOnSale(s)))) ?? toISODate(new Date());
}

export function countTodaySessions(movieId: string): number {
  const today = toISODate(new Date());
  return cinemas.reduce((n, c) => n + movieSessions(movieId, c.id, today).filter((s) => isOnSale(s)).length, 0);
}

export function nextSessions(limit: number): Session[] {
  for (const date of upcomingDates(2)) {
    const list = sessionsForDay('jardins', date).filter((s) => isOnSale(s)).sort((a, b) => a.time.localeCompare(b.time));
    const unique = list.filter((s, i) => list.findIndex((o) => o.movieId === s.movieId) === i);
    if (unique.length) return unique.slice(0, limit);
  }
  return [];
}
