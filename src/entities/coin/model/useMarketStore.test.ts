import { useMarketStore } from './useMarketStore';
import { CoinEntity } from './types';

describe('useMarketStore', () => {
  beforeEach(() => {
    useMarketStore.setState({ coins: {}, coinOrder: [] });
  });

  const mockCoin: CoinEntity = {
    symbol: 'BTCUSDT',
    baseAsset: 'BTC',
    quoteAsset: 'USDT',
    price: 65000,
    priceChangePercent: 2.5,
    high24h: 66000,
    low24h: 64000,
    volume24h: 1200,
    lastDirection: 'neutral',
    updatedAt: 1000,
  };

  it('should set initial coins and coinOrder', () => {
    useMarketStore.getState().setInitialCoins([mockCoin]);
    const state = useMarketStore.getState();

    expect(state.coinOrder).toEqual(['BTCUSDT']);
    expect(state.coins['BTCUSDT']).toEqual(mockCoin);
  });

  it('should apply batch updates only to existing coins', () => {
    useMarketStore.getState().setInitialCoins([mockCoin]);

    // Update existing coin and try updating non-existent coin
    useMarketStore.getState().applyBatchUpdates([
      { symbol: 'BTCUSDT', price: 65500, lastDirection: 'up', updatedAt: 2000 },
      { symbol: 'NONEXISTENT', price: 100, lastDirection: 'up', updatedAt: 2000 },
    ]);

    const state = useMarketStore.getState();
    expect(state.coins['BTCUSDT'].price).toBe(65500);
    expect(state.coins['BTCUSDT'].lastDirection).toBe('up');
    expect(state.coins['BTCUSDT'].baseAsset).toBe('BTC'); // retained old fields
    expect(state.coins['NONEXISTENT']).toBeUndefined();
  });
});
