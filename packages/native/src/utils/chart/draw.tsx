/** Chart drawing primitives built from plain Views: no native dependency. */
import { memo, type ReactNode } from "react";
import { View } from "react-native";
import type { Point } from "./geometry";
import { fillSpans, flatten } from "./raster";

export const vec = (x: number, y: number): Point => ({ x, y });
export const rect = (x: number, y: number, width: number, height: number) => ({
  x,
  y,
  width,
  height,
});

export function Canvas({
  style,
  children,
}: {
  style: { width: number; height: number };
  children: ReactNode;
}) {
  return (
    <View pointerEvents="none" style={style}>
      {children}
    </View>
  );
}

export function Group({
  clip,
  children,
}: {
  clip: ReturnType<typeof rect>;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        position: "absolute",
        left: clip.x,
        top: clip.y,
        width: clip.width,
        height: clip.height,
        overflow: "hidden",
      }}
    >
      <View style={{ position: "absolute", left: -clip.x, top: -clip.y }}>
        {children}
      </View>
    </View>
  );
}

function Segment({
  a,
  b,
  color,
  width,
}: {
  a: Point;
  b: Point;
  color: string;
  width: number;
}) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  return (
    <View
      style={{
        position: "absolute",
        left: (a.x + b.x - length) / 2,
        top: (a.y + b.y - width) / 2,
        width: length,
        height: width,
        backgroundColor: color,
        transform: [{ rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }],
      }}
    />
  );
}

export function Circle({
  cx,
  cy,
  r,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
}) {
  return (
    <View
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        backgroundColor: color,
      }}
    />
  );
}

export function Line({
  p1,
  p2,
  color,
  strokeWidth = 1,
}: {
  p1: Point;
  p2: Point;
  color: string;
  strokeWidth?: number;
}) {
  return <Segment a={p1} b={p2} color={color} width={strokeWidth} />;
}

export function RoundedRect({
  x,
  y,
  width,
  height,
  r,
  color,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  r: number;
  color: string;
}) {
  return (
    <View
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: r,
        backgroundColor: color,
      }}
    />
  );
}

export interface Fade {
  top: number;
  bottom: number;
  from: number;
  to: number;
  bands?: number;
}

export interface PathProps {
  path: string;
  color: string;
  style?: "fill" | "stroke";
  strokeWidth?: number;
  strokeCap?: "butt" | "round";
  /** Joints are always round. */
  strokeJoin?: "round";
  /** Applied to the whole shape, so overlapping pieces do not darken. */
  opacity?: number;
  /** Vertical opacity gradient for fills. */
  fade?: Fade;
  /** Width of one fill strip. Larger is faster and rougher. */
  step?: number;
}

export const Path = memo(function Path({
  path,
  color,
  style = "fill",
  strokeWidth = 1,
  strokeCap = "round",
  opacity = 1,
  fade,
  step = 2,
}: PathProps) {
  const shapes = flatten(path);
  const views: ReactNode[] = [];

  if (style === "stroke") {
    shapes.forEach((points, s) => {
      points.forEach((b, i) => {
        const a = points[i - 1];
        if (a) {
          views.push(
            <Segment
              key={`s${s}-${i}`}
              a={a}
              b={b}
              color={color}
              width={strokeWidth}
            />
          );
        }
        const end = i === 0 || i === points.length - 1;
        // round joints hide the notches between rotated segments
        if (strokeWidth >= 2 && (!end || strokeCap === "round")) {
          views.push(
            <Circle
              key={`j${s}-${i}`}
              cx={b.x}
              cy={b.y}
              r={strokeWidth / 2}
              color={color}
            />
          );
        }
      });
    });
  } else {
    const bands = fade ? fade.bands ?? 4 : 1;
    const size = fade ? (fade.bottom - fade.top) / bands : 0;
    fillSpans(shapes, step).forEach((span, i) => {
      for (let band = 0; band < bands; band++) {
        const from =
          fade && band > 0
            ? Math.max(span.y0, fade.top + size * band)
            : span.y0;
        const to =
          fade && band < bands - 1
            ? Math.min(span.y1, fade.top + size * (band + 1))
            : span.y1;
        if (to <= from) continue;
        views.push(
          <View
            key={`${i}-${band}`}
            style={{
              position: "absolute",
              left: span.x,
              top: from,
              // solid strips overlap a little so no seams show
              width: span.width + (fade ? 0 : 0.5),
              height: to - from,
              backgroundColor: color,
              opacity: fade
                ? fade.from +
                  ((fade.to - fade.from) * band) / Math.max(1, bands - 1)
                : 1,
            }}
          />
        );
      }
    });
    // a hairline outline smooths the stepped edge of solid shapes
    if (!fade) {
      shapes.forEach((points, s) =>
        points.forEach((b, i) => {
          const a = points[i - 1];
          if (a) {
            views.push(
              <Segment key={`o${s}-${i}`} a={a} b={b} color={color} width={1} />
            );
          }
        })
      );
    }
  }

  return (
    <View
      needsOffscreenAlphaCompositing={opacity < 1}
      style={{ position: "absolute", left: 0, top: 0, opacity }}
    >
      {views}
    </View>
  );
});
