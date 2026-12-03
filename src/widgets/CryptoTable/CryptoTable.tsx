'use client';

import React, { useState, useEffect, memo } from 'react';
import { CoinEntity } from '@/entities/coin/model/types';
import { useMarketStore } from '@/entities/coin/model/useMarketStore';
import { useCryptoSocket } from '@/entities/coin/api/useCryptoSocket';
import { useWatchlistStore } from '@/entities/coin/model/useWatchlistStore';
import { filterAndSortCoins, FilterTab, SortField, SortDirection } from '@/entities/coin/lib/filterAndSortCoins';
import { formatCurrency } from '@/shared/lib/formatCurrency';
import { SearchCrypto } from '@/features/SearchCrypto/SearchCrypto';
import { FilterTabs } from '@/features/FilterTabs/FilterTabs';
import { ToggleWatchlist } from '@/features/ToggleWatchlist/ToggleWatchlist';
import { Header } from '@/widgets/Header/Header';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import styles from './CryptoTable.module.scss';
import Link from 'next/link';

interface CryptoTableProps {
  initialCoins: CoinEntity[];
}

interface CoinRowProps {
  coin: CoinEntity;
}

const CoinRow = memo(({ coin }: CoinRowProps) => {
  return (
    <tr className={styles.row}>
      <td className={styles.cellStar}>
        <ToggleWatchlist symbol={coin.symbol} />
      </td>
      <td className={styles.cellSymbol}>
        <Link href={`/coin/${coin.symbol}`} className={styles.symbolLink}>
          <strong>{coin.baseAsset}</strong>
          <span className={styles.quoteAsset}>/{coin.quoteAsset}</span>
        </Link>
      </td>
      <td className={styles.cellPrice}>
        <Badge variant={coin.lastDirection}>{formatCurrency(coin.price)}</Badge>
      </td>
      <td className={styles.cellChange}>
        <span className={coin.priceChangePercent >= 0 ? styles.positive : styles.negative}>
          {coin.priceChangePercent >= 0 ? '+' : ''}{coin.priceChangePercent.toFixed(2)}%
        </span>
      </td>
      <td className={styles.cellHigh}>{formatCurrency(coin.high24h)}</td>
      <td className={styles.cellLow}>{formatCurrency(coin.low24h)}</td>
      <td className={styles.cellVolume}>${coin.volume24h.toLocaleString('en-US', { maximumFractionDigits: 0 })}</td>
    </tr>
  );
});

CoinRow.displayName = 'CoinRow';

export const CryptoTable: React.FC<CryptoTableProps> = ({ initialCoins }) => {
  const { setInitialCoins, coins } = useMarketStore();
  const { favorites } = useWatchlistStore();
  const { status } = useCryptoSocket({ url: 'wss://stream.binance.com:9443/ws/!miniTicker@arr' });

  const [query, setQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortField, setSortField] = useState<SortField>('volume24h');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    if (initialCoins && initialCoins.length > 0) {
      setInitialCoins(initialCoins);
    }
  }, [initialCoins, setInitialCoins]);

  const coinsArray = Object.values(coins);
  const displayedCoins = filterAndSortCoins(
    coinsArray,
    query,
    filterTab,
    favorites,
    { field: sortField, direction: sortDirection }
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className={styles.dashboard}>
      <Header socketStatus={status} />
      <main className={styles.main}>
        <div className={styles.controls}>
          <SearchCrypto value={query} onChange={setQuery} />
          <FilterTabs activeTab={filterTab} onChange={setFilterTab} />
        </div>

        {displayedCoins.length === 0 ? (
          <EmptyState
            title="Монеты не найдены"
            description={filterTab === 'favorites' ? 'В вашем избранном пока нет монет. Добавьте монеты кликом по звездочке из общего списка.' : 'По вашему запросу ничего не найдено. Попробуйте изменить параметры поиска.'}
            action={filterTab === 'favorites' ? <button type="button" className={styles.resetBtn} onClick={() => setFilterTab('all')}>Показать все монеты</button> : <button type="button" className={styles.resetBtn} onClick={() => setQuery('')}>Очистить поиск</button>}
          />
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.thStar}>⭐</th>
                  <th className={styles.thSymbol}>Актив</th>
                  <th className={styles.thPrice} onClick={() => handleSort('price')}>
                    Цена {sortField === 'price' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                  </th>
                  <th className={styles.thChange} onClick={() => handleSort('priceChangePercent')}>
                    24ч % {sortField === 'priceChangePercent' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                  </th>
                  <th className={styles.thHigh}>Максимум 24ч</th>
                  <th className={styles.thLow}>Минимум 24ч</th>
                  <th className={styles.thVolume} onClick={() => handleSort('volume24h')}>
                    Объем {sortField === 'volume24h' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedCoins.map((coin) => (
                  <CoinRow key={coin.symbol} coin={coin} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};
