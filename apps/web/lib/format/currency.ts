export function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value.replace(',', '.')) || 0;
  if (value && typeof value === 'object' && 'toString' in value) {
    return Number(String(value).replace(',', '.')) || 0;
  }
  return 0;
}

export function formatCurrency(value: unknown): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(toNumber(value));
}

export function formatPercent(value: unknown): string {
  return `${toNumber(value).toFixed(2)}%`;
}
