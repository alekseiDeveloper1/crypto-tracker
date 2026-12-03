import { mapRestTickerToCoin, mapWsTickerToCoinUpdate } from './coinMapper';
import { BinanceTicker24hrDTO, BinanceMiniTickerWSDTO } from '../model/types';

describe('coinMapper', () => {
  describe('mapRestTickerToCoin', () => {
    it('should correctly map BinanceTicker24hrDTO to CoinEntity', () => {
      const dto: BinanceTicker24hrDTO = {
        symbol: 'BTCUSDT',
        lastPrice: '65432.10',
        priceChangePercent: '2.45',
        highPrice: '66000.00',
        lowPrice: '64100.00',
        volume: '12345.67',
        closeTime: 1620000000000,
      };

      const coin = mapRestTickerToCoin(dto);

      expect(coin).toEqual({
        symbol: 'BTCUSDT',
        baseAsset: 'BTC',
        quoteAsset: 'USDT',
        price: 65432.10,
        priceChangePercent: 2.45,
        high24h: 66000.00,
        low24h: 64100.00,
        volume24h: 12345.67,
        lastDirection: 'neutral',
        updatedAt: 1620000000000,
      });
    });
  });

  describe('mapWsTickerToCoinUpdate', () => {
    const wsDto: BinanceMiniTickerWSDTO = {
      e: '24hrMiniTicker',
      E: 1620000000000,
      s: 'BTCUSDT',
      c: '65500.00',
      o: '64000.00',
      h: '66000.00',
      l: '64000.00',
      v: '12346.00',
    };

    it('should set direction to "up" when new price > prevPrice', () => {
      const update = mapWsTickerToCoinUpdate(wsDto, 65000.00);
      expect(update.price).toBe(65500.00);
      expect(update.lastDirection).toBe('up');
      expect(update.updatedAt).toBe(1620000000000);
    });

    it('should set direction to "down" when new price < prevPrice', () => {
      const update = mapWsTickerToCoinUpdate(wsDto, 66000.00);
      expect(update.price).toBe(65500.00);
      expect(update.lastDirection).toBe('down');
    });

    it('should set direction to "neutral" when new price === prevPrice', () => {
      const update = mapWsTickerToCoinUpdate(wsDto, 65500.00);
      expect(update.price).toBe(65500.00);
      expect(update.lastDirection).toBe('neutral');
    });

    it('should set direction to "neutral" when prevPrice is not provided', () => {
      const update = mapWsTickerToCoinUpdate(wsDto);
      expect(update.price).toBe(65500.00);
      expect(update.lastDirection).toBe('neutral');
    });
  });
});
