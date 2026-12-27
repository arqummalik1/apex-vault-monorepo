export function formatUsd(value: number): string {
  if (value <= 0) return 'Free access';
  if (value >= 1000) {
    const compact = value / 1000;
    const digits = compact >= 100 || Number.isInteger(compact) ? 0 : 1;
    return `$${compact.toFixed(digits)}k`;
  }
  return `$${value.toLocaleString('en-US')}`;
}

export function formatUsdFull(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

export function formatFreshness(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 'Recently verified';
  const hours = Math.max(0, Math.round((Date.now() - then) / 36e5));
  if (hours < 1) return 'Verified just now';
  if (hours < 24) return `Verified ${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Verified yesterday';
  if (days < 14) return `Verified ${days}d ago`;
  return `Verified ${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
