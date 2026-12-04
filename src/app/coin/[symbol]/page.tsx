import React, { Suspense } from 'react';
import Link from 'next/link';

import styles from './page.module.scss';
import { CoinCard } from '@/widgets/CoinCard/CoinCard';

interface CoinPageProps {
  params: Promise<{ symbol: string }>;
}

export default function CoinPage({ params }: CoinPageProps) {
  return (
    <div className={styles.container}>
      <div className={styles.headerNav}>
        <Link href="/" className={styles.backLink}>
          ← Назад к списку
        </Link>
      </div>

      <Suspense
        fallback={<div className={styles.card}>Загрузка данных...</div>}
      >
        <CoinCard params={params} />
      </Suspense>
    </div>
  );
}
