'use client';
import React from 'react';
import { useWatchlistStore } from '@/entities/coin/model/useWatchlistStore';
import styles from './ToggleWatchlist.module.scss';

interface ToggleWatchlistProps {
  symbol: string;
}

export const ToggleWatchlist: React.FC<ToggleWatchlistProps> = ({ symbol }) => {
  const { isFavorite, toggleFavorite } = useWatchlistStore();
  const favorite = isFavorite(symbol);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(symbol);
  };

  return (
    <button
      type="button"
      className={`${styles.starBtn} ${favorite ? styles.active : ''}`}
      onClick={handleClick}
      aria-label="Toggle watchlist"
    >
      {favorite ? '★' : '☆'}
    </button>
  );
};
