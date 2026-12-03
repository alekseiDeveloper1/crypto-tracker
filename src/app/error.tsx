'use client';

import React, { useEffect } from 'react';
import styles from './error.module.scss';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={styles.errorContainer}>
      <div className={styles.card}>
        <div className={styles.icon}>⚠️</div>
        <h2 className={styles.title}>Что-то пошло не так</h2>
        <p className={styles.message}>
          {error.message || 'Не удалось загрузить данные рынка. Пожалуйста, проверьте подключение к интернету.'}
        </p>
        <button type="button" className={styles.button} onClick={() => reset()}>
          Повторить попытку
        </button>
      </div>
    </div>
  );
}
