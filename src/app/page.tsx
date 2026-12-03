import React from 'react';
import { fetchTopCoins } from '@/entities/coin/api/fetchTopCoins';
import { CryptoTable } from '@/widgets/CryptoTable/CryptoTable';

export default async function HomePage() {
  const coins = await fetchTopCoins();
  return <CryptoTable initialCoins={coins} />;
}
