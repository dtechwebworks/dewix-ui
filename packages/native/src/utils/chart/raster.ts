/** Turns the path strings from `geometry.ts` into points and fill strips. */
import type { Point } from "./geometry";

const SPACING = 6;

/** Center of a clockwise-or-not arc of at most half a turn. */
function arcPoints(a: Point, b: Point, r: number, sweep: number): Point[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const chord = Math.hypot(dx, dy);
  if (!chord) return [b];
  const h = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4));
  const side = sweep ? 1 : -1;
  const cx = (a.x + b.x) / 2 - (side * h * dy) / chord;
  const cy = (a.y + b.y) / 2 + (side * h * dx) / chord;
  const start = Math.atan2(a.y - cy, a.x - cx);
  let turn = Math.atan2(b.y - cy, b.x - cx) - start;
  if (sweep && turn < 0) turn += Math.PI * 2;
  if (!sweep && turn > 0) turn -= Math.PI * 2;
  const n = Math.max(1, Math.ceil((Math.abs(turn) * r) / SPACING));
  return Array.from({ length: n }, (_, i) => {
    const angle = start + (turn * (i + 1)) / n;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });
}

/** Supports the absolute M, L, C, A and Z commands. */
export function flatten(path: string): Point[][] {
  const shapes: Point[][] = [];
  let current: Point[] = [];
  for (const [, command, body] of path.matchAll(/([MLCAZ])([^MLCAZ]*)/g)) {
    const n = body!.trim().split(/\s+/).map(Number);
    const from = current[current.length - 1]!;
    if (command === "M") {
      current = [{ x: n[0]!, y: n[1]! }];
      shapes.push(current);
    } else if (command === "L") {
      current.push({ x: n[0]!, y: n[1]! });
    } else if (command === "Z") {
      current.push(current[0]!);
    } else if (command === "A") {
      current.push(
        ...arcPoints(from, { x: n[5]!, y: n[6]! }, n[0]!, n[4]!)
      );
    } else {
      const [x1, y1, x2, y2, x, y] = n as [
        number,
        number,
        number,
        number,
        number,
        number
      ];
      const count = Math.max(
        1,
        Math.ceil(Math.hypot(x - from.x, y - from.y) / SPACING)
      );
      for (let i = 1; i <= count; i++) {
        const t = i / count;
        const u = 1 - t;
        const at = (p0: number, p1: number, p2: number, p3: number) =>
          u * u * u * p0 +
          3 * u * u * t * p1 +
          3 * u * t * t * p2 +
          t * t * t * p3;
        current.push({
          x: at(from.x, x1, x2, x),
          y: at(from.y, y1, y2, y),
        });
      }
    }
  }
  return shapes;
}

export type Span = { x: number; width: number; y0: number; y1: number };

/** Even-odd scanline fill as vertical strips. */
export function fillSpans(shapes: Point[][], step: number): Span[] {
  const xs = shapes.flatMap((s) => s.map((p) => p.x));
  if (!xs.length) return [];
  const min = Math.min(...xs);
  const max = Math.max(...xs);
  const count = Math.ceil((max - min) / step);
  const width = count ? (max - min) / count : 0;
  const spans: Span[] = [];
  for (let i = 0; i < count; i++) {
    const x = min + width * i;
    const mid = x + width / 2;
    const hits: number[] = [];
    for (const shape of shapes) {
      shape.forEach((a, j) => {
        const b = shape[(j + 1) % shape.length]!;
        if (a.x <= mid !== b.x <= mid) {
          hits.push(a.y + ((mid - a.x) / (b.x - a.x)) * (b.y - a.y));
        }
      });
    }
    hits.sort((p, q) => p - q);
    for (let h = 0; h + 1 < hits.length; h += 2) {
      spans.push({ x, width, y0: hits[h]!, y1: hits[h + 1]! });
    }
  }
  return spans;
}
