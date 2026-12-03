export interface BinanceTicker24hrDTO {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  closeTime?: number;
}

export interface BinanceMiniTickerWSDTO {
  e: '24hrMiniTicker';
  E: number;
  s: string;
  c: string;
  o: string;
  h: string;
  l: string;
  v: string;
}

export type PriceDirection = 'up' | 'down' | 'neutral';

export interface CoinEntity {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  price: number;
  priceChangePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  lastDirection: PriceDirection;
  updatedAt: number;
}

export type SocketStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';
