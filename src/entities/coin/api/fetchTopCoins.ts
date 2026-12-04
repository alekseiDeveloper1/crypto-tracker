import { BinanceTicker24hrDTO, CoinEntity } from '../model/types';
import { mapRestTickerToCoin } from '../lib/coinMapper';

const TOP_SYMBOLS = [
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
];

export async function fetchTopCoins(): Promise<CoinEntity[]> {
  const url = `https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${encodeURIComponent(
    JSON.stringify(TOP_SYMBOLS)
  )}`;
  const response = await fetch(url, {
    next: { revalidate: 30 },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch top coins: ${response.status} ${response.statusText}`
    );
  }

  const data: BinanceTicker24hrDTO[] = await response.json();

  const filtered = data.filter((item) => TOP_SYMBOLS.includes(item.symbol));

  const coins = filtered.map((item) => mapRestTickerToCoin(item));

  // Sort by volume24h descending
  return coins.sort((a, b) => b.volume24h - a.volume24h);
}
