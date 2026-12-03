import { useWatchlistStore } from './useWatchlistStore';

describe('useWatchlistStore', () => {
  beforeEach(() => {
    useWatchlistStore.setState({ favorites: [] });
    localStorage.clear();
  });

  it('should have initial empty favorites', () => {
    expect(useWatchlistStore.getState().favorites).toEqual([]);
  });

  it('should toggle favorite (add and remove)', () => {
    const { toggleFavorite, isFavorite } = useWatchlistStore.getState();

    expect(isFavorite('BTCUSDT')).toBe(false);

    useWatchlistStore.getState().toggleFavorite('BTCUSDT');
    expect(useWatchlistStore.getState().favorites).toEqual(['BTCUSDT']);
    expect(useWatchlistStore.getState().isFavorite('BTCUSDT')).toBe(true);

    // Toggle again to remove
    useWatchlistStore.getState().toggleFavorite('BTCUSDT');
    expect(useWatchlistStore.getState().favorites).toEqual([]);
    expect(useWatchlistStore.getState().isFavorite('BTCUSDT')).toBe(false);
  });

  it('should not add duplicate favorites', () => {
    useWatchlistStore.getState().toggleFavorite('ETHUSDT');
    useWatchlistStore.getState().toggleFavorite('ETHUSDT');
    useWatchlistStore.getState().toggleFavorite('ETHUSDT');
    expect(useWatchlistStore.getState().favorites).toEqual(['ETHUSDT']);
  });

  it('should clear all favorites', () => {
    useWatchlistStore.getState().toggleFavorite('BTCUSDT');
    useWatchlistStore.getState().toggleFavorite('ETHUSDT');
    expect(useWatchlistStore.getState().favorites.length).toBe(2);

    useWatchlistStore.getState().clearFavorites();
    expect(useWatchlistStore.getState().favorites).toEqual([]);
  });
});
