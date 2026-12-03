import { CoinEntity } from '../model/types';

export type FilterTab = 'all' | 'favorites';

export type SortField = 'price' | 'priceChangePercent' | 'volume24h';
export type SortDirection = 'asc' | 'desc';

export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

export function filterAndSortCoins(
  coins: CoinEntity[],
  query: string,
  filterTab: FilterTab,
  favorites: string[],
  sort: SortOptions
): CoinEntity[] {
  const trimmedQuery = query.trim().toLowerCase();

  const filtered = coins.filter((coin) => {
    // Filter tab
    if (filterTab === 'favorites' && !favorites.includes(coin.symbol)) {
      return false;
    }

    // Query filter
    if (trimmedQuery) {
      const matchSymbol = coin.symbol.toLowerCase().includes(trimmedQuery);
      const matchBase = coin.baseAsset.toLowerCase().includes(trimmedQuery);
      if (!matchSymbol && !matchBase) {
        return false;
      }
    }

    return true;
  });

  // Sort (without mutating)
  return [...filtered].sort((a, b) => {
    const aVal = a[sort.field];
    const bVal = b[sort.field];

    if (aVal < bVal) {
      return sort.direction === 'asc' ? -1 : 1;
    }
    if (aVal > bVal) {
      return sort.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
}
