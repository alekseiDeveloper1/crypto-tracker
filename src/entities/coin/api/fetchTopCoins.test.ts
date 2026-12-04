import { fetchTopCoins } from './fetchTopCoins';

describe('fetchTopCoins', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('should fetch and filter top USDT coins sorted by volume24h descending', async () => {
    const mockApiResponse = [
      { symbol: 'BTCUSDT', lastPrice: '65000', priceChangePercent: '2.5', highPrice: '66000', lowPrice: '64000', volume: '500' },
      { symbol: 'ETHUSDT', lastPrice: '3500', priceChangePercent: '-1.0', highPrice: '3600', lowPrice: '3400', volume: '1500' },
      { symbol: 'RANDOMUSDT', lastPrice: '10', priceChangePercent: '0', highPrice: '11', lowPrice: '9', volume: '10000' }, // not in top 20 list
    ];

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });

    const coins = await fetchTopCoins();

    const expectedUrl = `https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${encodeURIComponent(
      JSON.stringify([
        'BTCUSDT',
        'ETHUSDT',
        'SOLUSDT',
        'BNBUSDT',
        'XRPUSDT',
        'ADAUSDT',
        'DOGEUSDT',
        'AVAXUSDT',
        'DOTUSDT',
        'LINKUSDT',
        'MATICUSDT',
        'TRXUSDT',
        'UNIUSDT',
        'LTCUSDT',
        'ATOMUSDT',
      ])
    )}`;

    expect(global.fetch).toHaveBeenCalledWith(
      expectedUrl,
      { next: { revalidate: 30 } }
    );

    // Should include BTCUSDT and ETHUSDT, exclude RANDOMUSDT, and sort by volume descending (ETHUSDT 1500 > BTCUSDT 500)
    expect(coins).toHaveLength(2);
    expect(coins[0].symbol).toBe('ETHUSDT');
    expect(coins[1].symbol).toBe('BTCUSDT');
  });

  it('should throw an error when API request fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    });

    await expect(fetchTopCoins()).rejects.toThrow('Failed to fetch top coins: 500 Internal Server Error');
  });
});
