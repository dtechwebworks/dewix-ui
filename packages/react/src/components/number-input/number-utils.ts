export function countDecimals(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const str = num.toString();
  if (str.includes("e-")) {
    const [base, exp] = str.split("e-");
    const baseDecimals = base?.split(".")[1]?.length ?? 0;
    return baseDecimals + Number(exp ?? 0);
  }
  const parts = str.split(".");
  return parts[1]?.length ?? 0;
}

export function roundToPrecision(value: number, precision: number): number {
  if (!Number.isFinite(value)) return value;
  const clampedPrecision = Math.max(0, Math.min(20, Math.floor(precision)));
  const factor = Math.pow(10, clampedPrecision);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function stepNumber(
  current: number,
  delta: number,
  explicitPrecision?: number
): number {
  const inferredPrecision = Math.max(
    countDecimals(current),
    countDecimals(delta)
  );
  const precision = explicitPrecision ?? inferredPrecision;
  return roundToPrecision(current + delta, precision);
}

export function clampNumber(
  value: number,
  min?: number,
  max?: number
): number {
  let result = value;
  if (typeof min === "number" && Number.isFinite(min) && result < min) {
    result = min;
  }
  if (typeof max === "number" && Number.isFinite(max) && result > max) {
    result = max;
  }
  return result;
}

export function wrapNumber(
  value: number,
  min?: number,
  max?: number
): number {
  if (
    typeof min === "number" &&
    typeof max === "number" &&
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    max > min
  ) {
    if (value > max) return min;
    if (value < min) return max;
  }
  return clampNumber(value, min, max);
}

export function parseNumberText(
  raw: string,
  thousandSeparator: boolean | string = false
): number | null {
  let cleaned = raw.trim();
  if (!cleaned) return null;
  if (thousandSeparator) {
    const sep = typeof thousandSeparator === "string" ? thousandSeparator : ",";
    cleaned = cleaned.split(sep).join("");
  }
  if (cleaned === "-" || cleaned === "." || cleaned === "-.") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatNumberText(
  value: number | null,
  options: {
    precision?: number;
    thousandSeparator?: boolean | string;
  } = {}
): string {
  if (value === null || !Number.isFinite(value)) return "";
  const { precision, thousandSeparator } = options;
  const base =
    typeof precision === "number"
      ? value.toFixed(Math.max(0, Math.min(20, precision)))
      : String(value);

  if (!thousandSeparator) return base;
  const sep = typeof thousandSeparator === "string" ? thousandSeparator : ",";
  const [intPart, decPart] = base.split(".");
  const formattedInt = (intPart ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}
