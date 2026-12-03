export function formatCurrency(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '$0.00';
  }

  if (value >= 1) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } else {
    const formatted = Number(value.toFixed(6)).toString();
    return `$${formatted}`;
  }
}
