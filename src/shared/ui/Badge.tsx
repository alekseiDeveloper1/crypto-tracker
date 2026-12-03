import React from 'react';
import styles from './Badge.module.scss';
import { SocketStatus, PriceDirection } from '@/entities/coin/model/types';

interface BadgeProps {
  variant?: SocketStatus | PriceDirection | 'default';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', children }) => {
  return (
    <span className={`${styles.badge} ${styles[variant]}`}>
      {children}
    </span>
  );
};
