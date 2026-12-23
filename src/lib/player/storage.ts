// Storage can be blocked or full. The site must work the same without it.
export function read(key: string): string | null {
  try {
    return localStorage.getItem(`ss:${key}`);
  } catch {
    return null;
  }
}

export function write(key: string, value: string | number | null) {
  try {
    if (value === null) localStorage.removeItem(`ss:${key}`);
    else localStorage.setItem(`ss:${key}`, String(value));
  } catch {
    // The setting still applies for this visit.
  }
}

export function readNumber(key: string, min: number, max: number, fallback: number): number {
  const saved = read(key);
  const value = saved === null || saved.trim() === '' ? NaN : Number(saved);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}
