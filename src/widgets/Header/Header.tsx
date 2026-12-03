import React from 'react';
import Link from 'next/link';
import styles from './Header.module.scss';
import { Badge } from '@/shared/ui/Badge';
import { SocketStatus } from '@/entities/coin/model/types';

interface HeaderProps {
  socketStatus: SocketStatus;
}

export const Header: React.FC<HeaderProps> = ({ socketStatus }) => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>📈</span>
          <span className={styles.logoText}>Crypto Live Dashboard</span>
        </Link>
        <div className={styles.statusWrapper}>
          <span className={styles.statusLabel}>WebSocket:</span>
          <Badge variant={socketStatus}>{socketStatus}</Badge>
        </div>
      </div>
    </header>
  );
};
