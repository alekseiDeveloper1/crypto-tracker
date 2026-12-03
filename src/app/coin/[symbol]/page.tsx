import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchTopCoins } from '@/entities/coin/api/fetchTopCoins';
import { formatCurrency } from '@/shared/lib/formatCurrency';
import { ToggleWatchlist } from '@/features/ToggleWatchlist/ToggleWatchlist';
import styles from './page.module.scss';

interface CoinPageProps {
  params: Promise<{ symbol: string }>;
}

export default async function CoinPage({ params }: CoinPageProps) {
  const resolvedParams = await params;
  const symbol = resolvedParams.symbol.toUpperCase();

  const coins = await fetchTopCoins();
  const coin = coins.find((c) => c.symbol === symbol);

  if (!coin) {
    notFound();
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerNav}>
        <Link href="/" className={styles.backLink}>
          ← Назад к списку
        </Link>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.titleWrapper}>
            <h1>{coin.baseAsset}</h1>
            <span className={styles.quote}>/{coin.quoteAsset}</span>
          </div>
          <ToggleWatchlist symbol={coin.symbol} />
        </div>

        <div className={styles.priceSection}>
          <div className={styles.price}>{formatCurrency(coin.price)}</div>
          <div className={`${styles.change} ${coin.priceChangePercent >= 0 ? styles.positive : styles.negative}`}>
            {coin.priceChangePercent >= 0 ? '+' : ''}{coin.priceChangePercent.toFixed(2)}% за 24ч
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Максимум (24ч)</span>
            <span className={styles.statValue}>{formatCurrency(coin.high24h)}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Минимум (24ч)</span>
            <span className={styles.statValue}>{formatCurrency(coin.low24h)}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Объем торгов (24ч)</span>
            <span className={styles.statValue}>${coin.volume24h.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
