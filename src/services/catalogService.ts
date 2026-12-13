/**
 * Camada de catálogo. Hoje lê os mocks; para integrar uma API REST,
 * troque o corpo das funções por chamadas fetch mantendo as assinaturas.
 */
import { cinemas } from '../data/cinemas';
import { concessions } from '../data/concessions';
import { movies } from '../data/movies';
import type { Cinema, Concession, Movie } from '../types';

const latency = <T,>(value: T, ms = 220): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const catalog = {
  movies: (): Promise<Movie[]> => latency(movies),
  cinemas: (): Promise<Cinema[]> => latency(cinemas),
  concessions: (): Promise<Concession[]> => latency(concessions),
};

export const findMovie = (id: string | undefined): Movie | undefined => movies.find((m) => m.id === id);
export const findCinema = (id: string | undefined): Cinema | undefined => cinemas.find((c) => c.id === id);
export const findRoom = (cinemaId: string, roomId: string) => findCinema(cinemaId)?.rooms.find((r) => r.id === roomId);
export const findConcession = (id: string) => concessions.find((c) => c.id === id);
