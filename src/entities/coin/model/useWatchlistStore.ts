import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from '@/shared/lib/safeStorage';

interface WatchlistState {
  favorites: string[];
  toggleFavorite: (symbol: string) => void;
  isFavorite: (symbol: string) => boolean;
  clearFavorites: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggleFavorite: (symbol: string) => {
        const { favorites } = get();
        if (favorites.includes(symbol)) {
          set({ favorites: favorites.filter((s) => s !== symbol) });
        } else {
          set({ favorites: [...favorites, symbol] });
        }
      },
      isFavorite: (symbol: string) => {
        return get().favorites.includes(symbol);
      },
      clearFavorites: () => {
        set({ favorites: [] });
      },
    }),
    {
      name: 'crypto-watchlist',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
