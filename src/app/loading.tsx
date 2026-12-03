import React from 'react';
import styles from './loading.module.scss';

export default function Loading() {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.spinner} />
      <p className={styles.text}>Загрузка котировок...</p>
    </div>
  );
};
