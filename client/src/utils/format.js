export function formatTableNumber(tableNumber) {
  const num = parseInt(tableNumber, 10);
  if (Number.isNaN(num)) return String(tableNumber);
  return num < 10 ? `0${num}` : `${num}`;
}

export function formatCurrency(amount, currency = 'USD') {
  const value = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}
