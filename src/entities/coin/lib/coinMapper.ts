import { BinanceTicker24hrDTO, BinanceMiniTickerWSDTO, CoinEntity, PriceDirection } from '../model/types';

export function parseSymbol(symbol: string): { baseAsset: string; quoteAsset: string } {
  const upper = symbol.toUpperCase();
  const quotes = ['USDT', 'BUSD', 'USDC', 'BTC', 'ETH', 'BNB'];
  for (const quote of quotes) {
    if (upper.endsWith(quote) && upper.length > quote.length) {
      return {
        baseAsset: upper.slice(0, -quote.length),
        quoteAsset: quote,
      };
    }
  }
  return {
    baseAsset: upper,
    quoteAsset: 'USDT',
  };
}

export function mapRestTickerToCoin(dto: BinanceTicker24hrDTO): CoinEntity {
  const { baseAsset, quoteAsset } = parseSymbol(dto.symbol);
  return {
    symbol: dto.symbol,
    baseAsset,
    quoteAsset,
    price: parseFloat(dto.lastPrice),
    priceChangePercent: parseFloat(dto.priceChangePercent),
    high24h: parseFloat(dto.highPrice),
    low24h: parseFloat(dto.lowPrice),
    volume24h: parseFloat(dto.volume),
    lastDirection: 'neutral',
    updatedAt: dto.closeTime ?? 0,
  };
}

export function mapWsTickerToCoinUpdate(
  dto: BinanceMiniTickerWSDTO,
  prevPrice?: number
): Partial<CoinEntity> {
  const newPrice = parseFloat(dto.c);
  let lastDirection: PriceDirection = 'neutral';

  if (prevPrice !== undefined) {
    if (newPrice > prevPrice) {
      lastDirection = 'up';
    } else if (newPrice < prevPrice) {
      lastDirection = 'down';
    }
  }

  return {
    symbol: dto.s,
    price: newPrice,
    high24h: parseFloat(dto.h),
    low24h: parseFloat(dto.l),
    volume24h: parseFloat(dto.v),
    lastDirection,
    updatedAt: dto.E,
  };
}
