import { useEffect, useRef, useState } from 'react';
import { mapWsTickerToCoinUpdate } from '../lib/coinMapper';
import {
  BinanceMiniTickerWSDTO,
  CoinEntity,
  SocketStatus,
} from '../model/types';
import { useMarketStore } from '../model/useMarketStore';

interface UseCryptoSocketOptions {
  url: string;
  enabled?: boolean;
  batchIntervalMs?: number;
}

const MAX_RECONNECT_DELAY_MS = 30000;
const BASE_RECONNECT_DELAY_MS = 1000;

export function useCryptoSocket({
  url,
  enabled = true,
  batchIntervalMs = 500,
}: UseCryptoSocketOptions): { status: SocketStatus } {
  const [socketStatus, setSocketStatus] = useState<SocketStatus>('connecting');

  const bufferRef = useRef<Map<string, Partial<CoinEntity>>>(new Map());
  const reconnectAttemptRef = useRef<number>(0);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const wsRef = useRef<WebSocket | null>(null);
  const isUnmountedRef = useRef<boolean>(false);

  const isActive = Boolean(enabled && url);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    isUnmountedRef.current = false;

    const flushBuffer = () => {
      if (bufferRef.current.size === 0) return;

      const updates = Array.from(bufferRef.current.values());
      bufferRef.current.clear();
      useMarketStore.getState().applyBatchUpdates(updates);
    };

    const batchTimer = setInterval(flushBuffer, batchIntervalMs);

    const connect = () => {
      if (isUnmountedRef.current) return;

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (isUnmountedRef.current) {
          ws.close();
          return;
        }
        reconnectAttemptRef.current = 0;
        setSocketStatus('connected');
      };

      ws.onmessage = (event: MessageEvent) => {
        try {
          const parsed = JSON.parse(
            String(event.data)
          ) as BinanceMiniTickerWSDTO;
          if (parsed.e !== '24hrMiniTicker' || !parsed.s) return;

          const bufferedPrevPrice = bufferRef.current.get(parsed.s)?.price;
          const storePrevPrice =
            useMarketStore.getState().coins[parsed.s]?.price;
          const prevPrice = bufferedPrevPrice ?? storePrevPrice;

          const update = mapWsTickerToCoinUpdate(parsed, prevPrice);
          bufferRef.current.set(parsed.s, update);
        } catch {
          // Игнорируем невалидные JSON-сообщения
        }
      };

      ws.onerror = () => {
        // Ошибка сопровождается событием onclose
      };

      ws.onclose = () => {
        if (isUnmountedRef.current) return;

        setSocketStatus('reconnecting');
        const delay = Math.min(
          BASE_RECONNECT_DELAY_MS * Math.pow(2, reconnectAttemptRef.current),
          MAX_RECONNECT_DELAY_MS
        );
        reconnectAttemptRef.current += 1;

        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };
    };

    connect();

    return () => {
      isUnmountedRef.current = true;
      clearInterval(batchTimer);

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      bufferRef.current.clear();
    };
  }, [url, isActive, batchIntervalMs]);

  return {
    status: isActive ? socketStatus : 'disconnected',
  };
}
