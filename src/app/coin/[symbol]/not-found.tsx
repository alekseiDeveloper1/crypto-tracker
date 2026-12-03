import React from 'react';
import Link from 'next/link';
import styles from './not-found.module.scss';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.icon}>🔍</div>
        <h1>Монета не найдена</h1>
        <p>Запрашиваемая криптовалютная пара не существует или была удалена.</p>
        <Link href="/" className={styles.button}>
          Вернуться на главную
        </Link>
      </div>
    </div>
  );
}
