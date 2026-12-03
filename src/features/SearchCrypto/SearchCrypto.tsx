import React from 'react';
import styles from './SearchCrypto.module.scss';

interface SearchCryptoProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchCrypto: React.FC<SearchCryptoProps> = ({
  value,
  onChange,
  placeholder = 'Поиск по тикеру или названию...',
}) => {
  return (
    <div className={styles.searchWrapper}>
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
};
