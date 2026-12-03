import React from 'react';
import styles from './FilterTabs.module.scss';
import { FilterTab } from '@/entities/coin/lib/filterAndSortCoins';

interface FilterTabsProps {
  activeTab: FilterTab;
  onChange: (tab: FilterTab) => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({ activeTab, onChange }) => {
  return (
    <div className={styles.tabs}>
      <button
        type="button"
        className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
        onClick={() => onChange('all')}
      >
        Все монеты
      </button>
      <button
        type="button"
        className={`${styles.tab} ${activeTab === 'favorites' ? styles.active : ''}`}
        onClick={() => onChange('favorites')}
      >
        Избранное ⭐
      </button>
    </div>
  );
};
