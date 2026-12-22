/** Local-time date helpers. No date library. */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) =>
  new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() + n,
    d.getHours(),
    d.getMinutes()
  );
export const daysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();
/** Keeps the day of month where possible: 31 Jan + 1 month = 28/29 Feb. */
export const addMonths = (d: Date, n: number) => {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  return new Date(
    first.getFullYear(),
    first.getMonth(),
    Math.min(d.getDate(), daysInMonth(first.getFullYear(), first.getMonth()))
  );
};
export const startOfWeek = (d: Date, weekStartsOn: WeekStart) =>
  addDays(startOfDay(d), -((d.getDay() - weekStartsOn + 7) % 7));
export const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && startOfDay(a).getTime() === startOfDay(b).getTime();
export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Six weeks, so the grid never changes height between months. */
export function monthMatrix(month: Date, weekStartsOn: WeekStart) {
  const start = startOfWeek(startOfMonth(month), weekStartsOn);
  return Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i))
  );
}

export function formatDate(
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale?: string
) {
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return date.toDateString();
  }
}

export const formatDMY = (d: Date) =>
  `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;

export function maskDMY(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("/");
}

/** Returns null unless the text is a real calendar date in dd/mm/yyyy. */
export function parseDMY(text: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [day, month, year] = [
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  ];
  if (
    year < 1000 ||
    month < 0 ||
    month > 11 ||
    day < 1 ||
    day > daysInMonth(year, month)
  )
    return null;
  return new Date(year, month, day);
}

export const isOutOfRange = (d: Date, min?: Date, max?: Date) =>
  (!!min && startOfDay(d) < startOfDay(min)) ||
  (!!max && startOfDay(d) > startOfDay(max));
