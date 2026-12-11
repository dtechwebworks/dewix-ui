export type TimePeriod = "AM" | "PM";

export interface ParsedTime {
  hours: number;
  minutes: number;
  seconds: number;
}

export function clampStep(step: number | undefined, max: number): number {
  if (typeof step !== "number" || !Number.isFinite(step) || step < 1) {
    return 1;
  }
  const floored = Math.floor(step);
  return Math.min(floored, max);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function to12HourParts(hours24: number): {
  hour12: number;
  period: TimePeriod;
} {
  const normalized = ((hours24 % 24) + 24) % 24;
  if (normalized === 0) return { hour12: 12, period: "AM" };
  if (normalized === 12) return { hour12: 12, period: "PM" };
  if (normalized > 12) return { hour12: normalized - 12, period: "PM" };
  return { hour12: normalized, period: "AM" };
}

export function to24Hour(hour12: number, period: TimePeriod): number {
  if (period === "AM") {
    return hour12 === 12 ? 0 : hour12;
  }
  return hour12 === 12 ? 12 : hour12 + 12;
}

/**
 * Parses 24h ("HH:mm", "HH:mm:ss") or 12h ("hh:mm AM", "hh:mm:ss pm") strings.
 * Returns null for invalid strings or out-of-range components.
 */
export function parseTimeString(
  value: string | null | undefined
): ParsedTime | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(trimmed);
  if (!match) return null;

  const rawHour = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] !== undefined ? Number(match[3]) : 0;
  const meridiem = match[4]?.toUpperCase() as TimePeriod | undefined;

  if (
    !Number.isInteger(rawHour) ||
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds)
  ) {
    return null;
  }

  if (minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) {
    return null;
  }

  let hours24 = rawHour;
  if (meridiem) {
    if (rawHour < 1 || rawHour > 12) return null;
    hours24 = to24Hour(rawHour, meridiem);
  } else {
    if (rawHour < 0 || rawHour > 23) return null;
  }

  return { hours: hours24, minutes, seconds };
}

export function formatNormalizedTime(
  time: ParsedTime,
  showSeconds: boolean
): string {
  const base = `${pad2(time.hours)}:${pad2(time.minutes)}`;
  return showSeconds ? `${base}:${pad2(time.seconds)}` : base;
}

export function formatDisplayTime(
  time: ParsedTime,
  format: "12h" | "24h",
  showSeconds: boolean
): string {
  if (format === "24h") {
    return formatNormalizedTime(time, showSeconds);
  }
  const { hour12, period } = to12HourParts(time.hours);
  const base = `${pad2(hour12)}:${pad2(time.minutes)}`;
  const withSec = showSeconds ? `${base}:${pad2(time.seconds)}` : base;
  return `${withSec} ${period}`;
}

export function generateHourOptions(
  format: "12h" | "24h",
  hourStep: number
): number[] {
  const step = clampStep(hourStep, format === "12h" ? 12 : 24);
  if (format === "24h") {
    const out: number[] = [];
    for (let h = 0; h < 24; h += step) {
      out.push(h);
    }
    return out;
  }
  const out: number[] = [];
  for (let i = 0; i < 12; i += step) {
    out.push(i === 0 ? 12 : i);
  }
  return out;
}

export function generateMinuteOrSecondOptions(stepValue: number): number[] {
  const step = clampStep(stepValue, 60);
  const out: number[] = [];
  for (let i = 0; i < 60; i += step) {
    out.push(i);
  }
  return out;
}

export function getCurrentParsedTime(): ParsedTime {
  const now = new Date();
  return {
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
  };
}
