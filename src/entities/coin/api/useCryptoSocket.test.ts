import { renderHook, act, waitFor } from '@testing-library/react';
import WS from 'jest-websocket-mock';
import { useCryptoSocket } from './useCryptoSocket';
import { useMarketStore } from '../model/useMarketStore';

describe('useCryptoSocket', () => {
  let server: WS;
  const WS_URL = 'ws://localhost:1234/ws';

  beforeEach(() => {
    server = new WS(WS_URL);
    useMarketStore.setState({ coins: {}, coinOrder: [] });
  });

  afterEach(() => {
    WS.clean();
  });

  it('should connect successfully and update status to connected', async () => {
    const { result } = renderHook(() =>
      useCryptoSocket({ url: WS_URL, enabled: true })
    );

    expect(result.current.status).toBe('connecting');

    await waitFor(() => {
      expect(result.current.status).toBe('connected');
    });
  });

  it('should batch incoming messages and flush to store after 500ms', async () => {
    const mockCoin = {
      symbol: 'BTCUSDT',
      baseAsset: 'BTC',
      quoteAsset: 'USDT',
      price: 60000,
      priceChangePercent: 1,
      high24h: 61000,
      low24h: 59000,
      volume24h: 100,
      lastDirection: 'neutral' as const,
      updatedAt: 1000,
    };
    useMarketStore.getState().setInitialCoins([mockCoin]);

    const { result } = renderHook(() =>
      useCryptoSocket({ url: WS_URL, enabled: true })
    );

    await waitFor(() => {
      expect(result.current.status).toBe('connected');
    });

    act(() => {
      server.send(
        JSON.stringify({
          e: '24hrMiniTicker',
          E: 1001,
          s: 'BTCUSDT',
          c: '60100',
          o: '60000',
          h: '61000',
          l: '59000',
          v: '101',
        })
      );
      server.send(
        JSON.stringify({
          e: '24hrMiniTicker',
          E: 1002,
          s: 'BTCUSDT',
          c: '60200',
          o: '60000',
          h: '61000',
          l: '59000',
          v: '102',
        })
      );
      server.send(
        JSON.stringify({
          e: '24hrMiniTicker',
          E: 1003,
          s: 'BTCUSDT',
          c: '60300',
          o: '60000',
          h: '61000',
          l: '59000',
          v: '103',
        })
      );
    });

    expect(useMarketStore.getState().coins['BTCUSDT'].price).toBe(60000);

    await waitFor(
      () => {
        expect(useMarketStore.getState().coins['BTCUSDT'].price).toBe(60300);
      },
      { timeout: 1000 }
    );

    expect(useMarketStore.getState().coins['BTCUSDT'].lastDirection).toBe('up');
  });

  it('should handle reconnect with exponential backoff on close', async () => {
    const { result } = renderHook(() =>
      useCryptoSocket({ url: WS_URL, enabled: true })
    );

    await waitFor(() => {
      expect(result.current.status).toBe('connected');
    });

    act(() => {
      server.close();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('reconnecting');
    });

    const newServer = new WS(WS_URL);

    await waitFor(
      () => {
        expect(result.current.status).toBe('connected');
      },
      { timeout: 2000 }
    );

    act(() => {
      newServer.close();
    });
  });

  it('should clean up socket and timers on unmount', async () => {
    const { result, unmount } = renderHook(() =>
      useCryptoSocket({ url: WS_URL, enabled: true })
    );

    await waitFor(() => {
      expect(result.current.status).toBe('connected');
    });

    unmount();

    await waitFor(() => {
      expect(
        server.server.clients().every((c) => c.readyState === WebSocket.CLOSED)
      ).toBe(true);
    });
  });
});
