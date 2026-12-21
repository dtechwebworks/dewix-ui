/**
 * Timezone-safe local date utilities for DatePicker.
 * All comparisons normalize to local calendar year/month/day without mutating inputs.
 */

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

export function cloneDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function addMonths(date: Date, months: number): Date {
  const targetMonthIndex = date.getMonth() + months;
  const targetFirst = new Date(date.getFullYear(), targetMonthIndex, 1);
  const maxDay = getDaysInMonth(
    targetFirst.getFullYear(),
    targetFirst.getMonth()
  );
  const clampedDay = Math.min(date.getDate(), maxDay);
  return new Date(targetFirst.getFullYear(), targetFirst.getMonth(), clampedDay);
}

export function addYears(date: Date, years: number): Date {
  return addMonths(date, years * 12);
}

export function isSameDay(
  a: Date | null | undefined,
  b: Date | null | undefined
): boolean {
  if (!isValidDate(a) || !isValidDate(b)) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(
  a: Date | null | undefined,
  b: Date | null | undefined
): boolean {
  if (!isValidDate(a) || !isValidDate(b)) return false;
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
  );
}

export function compareDays(a: Date, b: Date): number {
  const ay = a.getFullYear();
  const by = b.getFullYear();
  if (ay !== by) return ay < by ? -1 : 1;

  const am = a.getMonth();
  const bm = b.getMonth();
  if (am !== bm) return am < bm ? -1 : 1;

  const ad = a.getDate();
  const bd = b.getDate();
  if (ad !== bd) return ad < bd ? -1 : 1;

  return 0;
}

export function isBeforeDay(a: Date, b: Date): boolean {
  return compareDays(a, b) < 0;
}

export function isAfterDay(a: Date, b: Date): boolean {
  return compareDays(a, b) > 0;
}

export function isBetweenDays(
  date: Date,
  start: Date,
  end: Date
): boolean {
  const min = compareDays(start, end) <= 0 ? start : end;
  const max = compareDays(start, end) <= 0 ? end : start;
  return compareDays(date, min) >= 0 && compareDays(date, max) <= 0;
}

/**
 * Computes ISO-8601 week number (1-53) using UTC arithmetic on local Y/M/D
 * so DST transitions never skew week calculation.
 */
export function getISOWeekNumber(date: Date): number {
  const utc = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Generates a 6-week (42-day) calendar matrix for the given year & month.
 * Fixed 6 rows prevent height jumps when navigating across months.
 */
export function getCalendarWeeks(
  year: number,
  month: number,
  firstDayOfWeek: number = 0
): Date[][] {
  const normalizedStart = ((firstDayOfWeek % 7) + 7) % 7;
  const firstOfMonth = new Date(year, month, 1);
  const firstWeekday = firstOfMonth.getDay();
  const leadingDays = (firstWeekday - normalizedStart + 7) % 7;

  const gridStart = new Date(year, month, 1 - leadingDays);
  const weeks: Date[][] = [];

  for (let weekIndex = 0; weekIndex < 6; weekIndex++) {
    const week: Date[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      week.push(addDays(gridStart, weekIndex * 7 + dayIndex));
    }
    weeks.push(week);
  }

  return weeks;
}

export interface WeekdayLabel {
  short: string;
  long: string;
}

export function getWeekdayLabels(
  locale?: string,
  firstDayOfWeek: number = 0
): WeekdayLabel[] {
  const normalizedStart = ((firstDayOfWeek % 7) + 7) % 7;
  const shortFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longFmt = new Intl.DateTimeFormat(locale, { weekday: "long" });

  const labels: WeekdayLabel[] = [];
  // 2024-01-07 is a Sunday (day 0)
  for (let i = 0; i < 7; i++) {
    const dayOffset = (normalizedStart + i) % 7;
    const refDate = new Date(2024, 0, 7 + dayOffset);
    labels.push({
      short: shortFmt.format(refDate),
      long: longFmt.format(refDate),
    });
  }
  return labels;
}

export function getMonthNames(
  locale?: string,
  format: "long" | "short" = "long"
): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { month: format });
  const names: string[] = [];
  for (let m = 0; m < 12; m++) {
    names.push(fmt.format(new Date(2024, m, 1)));
  }
  return names;
}

export function formatMonthYear(
  year: number,
  month: number,
  locale?: string
): string {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month, 1));
}

export function formatDateValue(
  date: Date | null | undefined,
  locale?: string,
  formatOptions?: Intl.DateTimeFormatOptions
): string {
  if (!isValidDate(date)) return "";
  return new Intl.DateTimeFormat(
    locale,
    formatOptions ?? {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  ).format(date);
}

export function formatAccessibleDate(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * Parses common user-entered date strings (YYYY-MM-DD or MM/DD/YYYY)
 * into a local Date without UTC shift. Returns null if invalid.
 */
export function parseDateInput(text: string): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // ISO-like YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const candidate = new Date(year, month, day);
    if (
      candidate.getFullYear() === year &&
      candidate.getMonth() === month &&
      candidate.getDate() === day
    ) {
      return candidate;
    }
    return null;
  }

  // US-like MM/DD/YYYY
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const month = Number(slashMatch[1]) - 1;
    const day = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    const candidate = new Date(year, month, day);
    if (
      candidate.getFullYear() === year &&
      candidate.getMonth() === month &&
      candidate.getDate() === day
    ) {
      return candidate;
    }
    return null;
  }

  return null;
}

export function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
