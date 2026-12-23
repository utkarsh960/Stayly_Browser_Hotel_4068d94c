const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function addDays(s: string, n: number): string {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = parseISO(checkOut).getTime() - parseISO(checkIn).getTime();
  return Math.max(0, Math.round(ms / 86400000));
}

export function defaultStay(): { checkIn: string; checkOut: string } {
  const checkIn = addDays(todayISO(), 21);
  return { checkIn, checkOut: addDays(checkIn, 3) };
}

export function formatShort(s: string): string {
  return parseISO(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatLong(s: string): string {
  return parseISO(s).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthYear(s: string): string {
  return parseISO(s).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatWeekday(s: string): string {
  return parseISO(s).toLocaleDateString('en-US', { weekday: 'short' });
}

export function startOfMonth(s: string): string {
  const d = parseISO(s);
  return toISO(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function addMonths(s: string, n: number): string {
  const d = parseISO(s);
  return toISO(new Date(d.getFullYear(), d.getMonth() + n, 1));
}

// Weeks (Monday first) of a month; null pads the days outside it.
export function monthGrid(monthStart: string): (string | null)[][] {
  const first = parseISO(monthStart);
  const year = first.getFullYear();
  const month = first.getMonth();
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(toISO(new Date(year, month, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
