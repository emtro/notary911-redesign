export function formatUSD(amount: number): string {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function normalizePrice(input: string | number): string {
  if (typeof input === 'number') return formatUSD(input);
  const trimmed = input.trim();
  if (/^\$/.test(trimmed)) return trimmed;
  const asNumber = Number(trimmed.replace(/[^0-9.]/g, ''));
  if (!Number.isNaN(asNumber)) return formatUSD(asNumber);
  return `$${trimmed}`;
}


