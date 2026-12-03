import { create } from 'zustand';
import { CoinEntity } from './types';

interface MarketState {
  coins: Record<string, CoinEntity>;
  coinOrder: string[];
  setInitialCoins: (coins: CoinEntity[]) => void;
  applyBatchUpdates: (updates: Partial<CoinEntity>[]) => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  coins: {},
  coinOrder: [],
  setInitialCoins: (coinsList: CoinEntity[]) => {
    const coins: Record<string, CoinEntity> = {};
    const coinOrder: string[] = [];
    for (const coin of coinsList) {
      coins[coin.symbol] = coin;
      coinOrder.push(coin.symbol);
    }
    set({ coins, coinOrder });
  },
  applyBatchUpdates: (updates: Partial<CoinEntity>[]) => {
    const { coins } = get();
    let hasChanges = false;
    const newCoins = { ...coins };

    for (const update of updates) {
      if (update.symbol && newCoins[update.symbol]) {
        newCoins[update.symbol] = {
          ...newCoins[update.symbol],
          ...update,
        } as CoinEntity;
        hasChanges = true;
      }
    }

    if (hasChanges) {
      set({ coins: newCoins });
    }
  },
}));
