const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a `YYYY-MM-DD` string into a UTC midnight Date.
 * Returns null when the string is not a real calendar date.
 */
export function parseDateOnly(value: string): Date | null {
  if (!DATE_ONLY.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  // Reject rollovers such as 2026-02-31 which JS silently normalises.
  return date.toISOString().slice(0, 10) === value ? date : null;
}

export function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}
