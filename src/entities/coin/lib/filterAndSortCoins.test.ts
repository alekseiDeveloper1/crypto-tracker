import { filterAndSortCoins } from './filterAndSortCoins';
import { CoinEntity } from '../model/types';

describe('filterAndSortCoins', () => {
  const mockCoins: CoinEntity[] = [
    {
      symbol: 'BTCUSDT',
      baseAsset: 'BTC',
      quoteAsset: 'USDT',
      price: 65000,
      priceChangePercent: 5.2,
      high24h: 66000,
      low24h: 64000,
      volume24h: 1500,
      lastDirection: 'neutral',
      updatedAt: 1000,
    },
    {
      symbol: 'ETHUSDT',
      baseAsset: 'ETH',
      quoteAsset: 'USDT',
      price: 3500,
      priceChangePercent: -1.5,
      high24h: 3600,
      low24h: 3400,
      volume24h: 2500,
      lastDirection: 'neutral',
      updatedAt: 1000,
    },
    {
      symbol: 'SOLUSDT',
      baseAsset: 'SOL',
      quoteAsset: 'USDT',
      price: 150,
      priceChangePercent: 12.0,
      high24h: 155,
      low24h: 135,
      volume24h: 3500,
      lastDirection: 'neutral',
      updatedAt: 1000,
    },
  ];

  it('should filter by query (case-insensitive, trimmed)', () => {
    const result = filterAndSortCoins(mockCoins, '  btc  ', 'all', [], { field: 'price', direction: 'desc' });
    expect(result).toHaveLength(1);
    expect(result[0].symbol).toBe('BTCUSDT');
  });

  it('should filter by favorites when active', () => {
    const result = filterAndSortCoins(mockCoins, '', 'favorites', ['ETHUSDT'], { field: 'price', direction: 'desc' });
    expect(result).toHaveLength(1);
    expect(result[0].symbol).toBe('ETHUSDT');
  });

  it('should sort correctly by specified field and direction', () => {
    const ascResult = filterAndSortCoins(mockCoins, '', 'all', [], { field: 'price', direction: 'asc' });
    expect(ascResult.map(c => c.symbol)).toEqual(['SOLUSDT', 'ETHUSDT', 'BTCUSDT']);

    const descResult = filterAndSortCoins(mockCoins, '', 'all', [], { field: 'priceChangePercent', direction: 'desc' });
    expect(descResult.map(c => c.symbol)).toEqual(['SOLUSDT', 'BTCUSDT', 'ETHUSDT']);
  });

  it('should not mutate original array', () => {
    const originalCopy = [...mockCoins];
    filterAndSortCoins(mockCoins, '', 'all', [], { field: 'price', direction: 'asc' });
    expect(mockCoins).toEqual(originalCopy);
  });
});
