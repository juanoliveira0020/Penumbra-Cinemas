import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistent } from '../services/storage';

interface ProfileState {
  name: string;
  email: string;
  city: string;
  favorites: string[];
  reducedMotion: boolean;
  update: (patch: Partial<Pick<ProfileState, 'name' | 'email' | 'city' | 'reducedMotion'>>) => void;
  toggleFavorite: (movieId: string) => void;
  reset: () => void;
}

const initial = { name: 'Visitante Penumbra', email: 'visitante@exemplo.com', city: 'São Paulo', favorites: [] as string[], reducedMotion: false };

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      ...initial,
      update: (patch) => set(patch),
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      reset: () => set(initial),
    }),
    { name: 'penumbra:perfil', storage: persistent },
  ),
);
