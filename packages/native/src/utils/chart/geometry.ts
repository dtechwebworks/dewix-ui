/** Pure chart math. No React or native imports, so it is easy to test. */
export type Point = { x: number; y: number };
export type Curve = "linear" | "monotone" | "step";

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const round = (v: number) => Math.round(v * 100) / 100;

export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    min -= Math.abs(min) * 0.1 || 1;
    max += Math.abs(max) * 0.1 || 1;
  }
  const raw = (max - min) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  const step = (unit >= 5 ? 10 : unit >= 2 ? 5 : unit >= 1 ? 2 : 1) * power;
  const start = Math.floor(min / step);
  const end = Math.ceil(max / step);
  return Array.from({ length: end - start + 1 }, (_, i) =>
    Number(((start + i) * step).toPrecision(12))
  );
}

function slopes(p: Point[]): number[] {
  const s = p.slice(1).map((b, i) => {
    const h = b.x - p[i]!.x;
    return h ? (b.y - p[i]!.y) / h : 0;
  });
  const m = p.map((_, i) => {
    if (i === 0 || i === p.length - 1) return 0;
    const h0 = p[i]!.x - p[i - 1]!.x;
    const h1 = p[i + 1]!.x - p[i]!.x;
    const a = s[i - 1]!;
    const b = s[i]!;
    const mean = (a * h1 + b * h0) / (h0 + h1 || 1);
    // Steffen limiter: the curve never overshoots the data
    return (
      (Math.sign(a) + Math.sign(b)) *
      Math.min(Math.abs(a), Math.abs(b), 0.5 * Math.abs(mean))
    );
  });
  if (p.length > 1) {
    const last = p.length - 1;
    m[0] = (3 * s[0]! - m[1]!) / 2;
    m[last] = (3 * s[last - 1]! - m[last - 1]!) / 2;
    if (p.length === 2) m[0] = m[1] = s[0]!;
  }
  return m;
}

/** SVG commands that continue from `p[0]` to the end of the run. */
function segments(p: Point[], curve: Curve): string {
  const m = curve === "monotone" ? slopes(p) : [];
  let d = "";
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]!;
    const b = p[i]!;
    if (curve === "monotone") {
      const h = (b.x - a.x) / 3;
      d += `C${round(a.x + h)} ${round(a.y + m[i - 1]! * h)} ${round(b.x - h)} ${round(b.y - m[i]! * h)} ${round(b.x)} ${round(b.y)}`;
    } else if (curve === "step") {
      const mid = round((a.x + b.x) / 2);
      d += `L${mid} ${round(a.y)}L${mid} ${round(b.y)}L${round(b.x)} ${round(b.y)}`;
    } else {
      d += `L${round(b.x)} ${round(b.y)}`;
    }
  }
  return d;
}

/** Splits on `null` so missing values leave a gap. */
export function runs<T>(items: (T | null)[]): T[][] {
  const out: T[][] = [];
  let run: T[] = [];
  for (const item of items) {
    if (item === null) {
      if (run.length) out.push(run);
      run = [];
    } else run.push(item);
  }
  if (run.length) out.push(run);
  return out;
}

export function linePath(points: (Point | null)[], curve: Curve = "linear") {
  return runs(points)
    .map((r) => `M${round(r[0]!.x)} ${round(r[0]!.y)}${segments(r, curve)}`)
    .join("");
}

export type BandPoint = { x: number; top: number; bottom: number };

/** Closed shape between a top and a bottom edge. */
export function areaPath(
  points: (BandPoint | null)[],
  curve: Curve = "linear"
) {
  return runs(points)
    .map((r) => {
      const top = r.map((p) => ({ x: p.x, y: p.top }));
      const bottom = r.map((p) => ({ x: p.x, y: p.bottom })).reverse();
      return `M${round(top[0]!.x)} ${round(top[0]!.y)}${segments(top, curve)}L${round(bottom[0]!.x)} ${round(bottom[0]!.y)}${segments(bottom, curve)}Z`;
    })
    .join("");
}

/** Degrees, clockwise, 0 at twelve o'clock. */
export function polar(cx: number, cy: number, r: number, angle: number): Point {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export function angleAt(cx: number, cy: number, x: number, y: number) {
  return ((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 450) % 360;
}

const at = (p: Point) => `${round(p.x)} ${round(p.y)}`;

/** Open arc, for stroked rings. */
export function arcPath(
  cx: number,
  cy: number,
  r: number,
  start: number,
  end: number
): string {
  const stop = start + clamp(end - start, 0, 360);
  return `M${at(polar(cx, cy, r, start))}${turn(cx, cy, r, start, stop)}`;
}

/** Arc commands from the current point, in pieces of at most half a turn. */
function turn(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number
): string {
  const flag = to > from ? 1 : 0;
  const parts = Math.abs(to - from) > 180 ? 2 : 1;
  let d = "";
  for (let i = 1; i <= parts; i++) {
    const p = polar(cx, cy, r, from + ((to - from) * i) / parts);
    d += `A${r} ${r} 0 0 ${flag} ${at(p)}`;
  }
  return d;
}

/** Filled pie or donut wedge. */
export function slicePath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number
): string {
  const stop = start + clamp(end - start, 0, 359.99);
  const head = `M${at(polar(cx, cy, outer, start))}${turn(cx, cy, outer, start, stop)}`;
  if (inner <= 0) return `${head}L${round(cx)} ${round(cy)}Z`;
  return `${head}L${at(polar(cx, cy, inner, stop))}${turn(cx, cy, inner, stop, start)}Z`;
}

/**
 * Stacks values per row. Positives grow up from zero and negatives grow down.
 * Returns `result[series][row]`.
 */
export function stack(values: (number | null)[][]) {
  const rows = values[0]?.length ?? 0;
  const up = new Array<number>(rows).fill(0);
  const down = new Array<number>(rows).fill(0);
  return values.map((series) =>
    series.map((v, i) => {
      if (v === null) return null;
      const base = v >= 0 ? up : down;
      const from = base[i]!;
      base[i] = from + v;
      return { from, to: from + v };
    })
  );
}
