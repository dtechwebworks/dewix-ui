import { Circle, Path, RoundedRect } from "./draw";
import { withAlpha } from "../style";
import type { PlotGeometry } from "./CartesianFrame";
import { linePath, type Curve, type Point } from "./geometry";

export function LineMark({
  points,
  color,
  curve,
  strokeWidth,
  dots,
  geometry,
}: {
  points: (Point | null)[];
  color: string;
  curve: Curve;
  strokeWidth: number;
  dots: boolean;
  geometry: PlotGeometry;
}) {
  return (
    <>
      <Path
        path={linePath(points, curve)}
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
        strokeCap="round"
      />
      {points.map((p, i) =>
        p && (dots || i === geometry.selected) ? (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === geometry.selected ? 5 : 3}
            color={color}
          />
        ) : null
      )}
    </>
  );
}

export function BarMark({
  x,
  y,
  width,
  height,
  radius,
  color,
  dimmed,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  color: string;
  dimmed: boolean;
}) {
  if (width <= 0 || height <= 0) return null;
  return (
    <RoundedRect
      x={x}
      y={y}
      width={width}
      height={height}
      r={Math.min(radius, width / 2, height / 2)}
      color={dimmed ? withAlpha(color, 0.4) : color}
    />
  );
}
