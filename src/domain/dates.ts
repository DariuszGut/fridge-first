/**
 * Calendar days are plain `YYYY-MM-DD` strings in the phone's local time.
 * All arithmetic goes through UTC, so daylight saving changes can never add or drop a day.
 */
export type Day = string;

const MS_PER_DAY = 86_400_000;

function toUtc(day: Day): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(ms: number): Day {
  return new Date(ms).toISOString().slice(0, 10);
}

export function dayOf(date: Date): Day {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: Day, days: number): Day {
  return fromUtc(toUtc(day) + days * MS_PER_DAY);
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: Day, to: Day): number {
  return Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
}

export function earlier(a: Day, b: Day): Day {
  return a < b ? a : b;
}

export function isDay(value: unknown): value is Day {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && fromUtc(toUtc(value)) === value;
}

export function dayParts(day: Day) {
  const date = new Date(toUtc(day));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
    date: date.getUTCDate(),
    /** 0 is Sunday. */
    weekday: date.getUTCDay(),
  };
}

/** The weeks of a month, starting on Monday, padded with nulls. */
export function monthGrid(year: number, month: number): (Day | null)[][] {
  const first = fromUtc(Date.UTC(year, month, 1));
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (dayParts(first).weekday + 6) % 7;
  const cells: (Day | null)[] = Array(lead).fill(null);
  for (let i = 0; i < count; i++) cells.push(addDays(first, i));
  while (cells.length % 7) cells.push(null);
  const weeks: (Day | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * Splits a number of days into the unit shown on labels: days up to 13, whole weeks up to 59 days,
 * then whole months. Always rounds down, so a label never promises more time than there is.
 */
export function spanOf(days: number): { unit: 'day' | 'week' | 'month'; count: number } {
  if (days >= 60) return { unit: 'month', count: Math.floor(days / 30) };
  if (days >= 14) return { unit: 'week', count: Math.floor(days / 7) };
  return { unit: 'day', count: days };
}
