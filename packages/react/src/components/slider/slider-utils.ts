import { countDecimals, roundToPrecision } from "../number-input/number-utils.js";
import type { SliderMark } from "./Slider.types.js";

export function clampSliderValue(
  value: number,
  min: number,
  max: number
): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function snapToStep(
  value: number,
  min: number,
  max: number,
  step: number
): number {
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const clamped = clampSliderValue(value, min, max);
  const steps = Math.round((clamped - min) / safeStep);
  const precision = Math.max(countDecimals(min), countDecimals(safeStep));
  const snapped = roundToPrecision(min + steps * safeStep, precision);
  return clampSliderValue(snapped, min, max);
}

export function valueToPercent(
  value: number,
  min: number,
  max: number
): number {
  if (max <= min) return 0;
  const pct = ((value - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, pct));
}

export function percentToValue(
  ratio: number,
  min: number,
  max: number,
  step: number
): number {
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  const raw = min + clampedRatio * (max - min);
  return snapToStep(raw, min, max, step);
}

export function normalizeRangePair(
  pair: [number, number],
  min: number,
  max: number,
  step: number,
  minDistance: number,
  allowCross: boolean
): [number, number] {
  let a = snapToStep(pair[0], min, max, step);
  let b = snapToStep(pair[1], min, max, step);
  if (!allowCross) {
    if (a > b) {
      a = b;
    }
    if (b - a < minDistance) {
      b = clampSliderValue(a + minDistance, min, max);
      if (b - a < minDistance) {
        a = clampSliderValue(b - minDistance, min, max);
      }
    }
  }
  return [a, b];
}

export function resolveMarks(
  marks: boolean | SliderMark[] | undefined,
  min: number,
  max: number,
  step: number
): SliderMark[] {
  if (!marks) return [];
  if (Array.isArray(marks)) {
    return marks.filter((m) => m.value >= min && m.value <= max);
  }
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const count = Math.floor((max - min) / safeStep);
  // Avoid generating excessive auto-marks when step is very fine
  if (count > 20) {
    return [
      { value: min, label: String(min) },
      { value: snapToStep((min + max) / 2, min, max, safeStep), label: String(snapToStep((min + max) / 2, min, max, safeStep)) },
      { value: max, label: String(max) },
    ];
  }
  const out: SliderMark[] = [];
  const precision = Math.max(countDecimals(min), countDecimals(safeStep));
  for (let i = 0; i <= count; i++) {
    const v = clampSliderValue(roundToPrecision(min + i * safeStep, precision), min, max);
    out.push({ value: v, label: String(v) });
  }
  return out;
}
