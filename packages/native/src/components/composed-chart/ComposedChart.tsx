import { forwardRef, type ComponentRef } from "react";
import type { View } from "react-native";
import { Path } from "../../utils/chart/draw";
import {
  CartesianFrame,
  type CartesianChartProps,
} from "../../utils/chart/CartesianFrame";
import {
  chartColor,
  numberAt,
  type ChartSeries,
} from "../../utils/chart/common";
import { areaPath, clamp, type Curve } from "../../utils/chart/geometry";
import { BarMark, LineMark } from "../../utils/chart/marks";
import type { ForwardRefComponent } from "../../utils/types";

export interface ComposedSeries extends ChartSeries {
  type: "bar" | "line" | "area";
}

export interface ComposedChartProps extends CartesianChartProps {
  series: ComposedSeries[];
  curve?: Curve;
  strokeWidth?: number;
  showDots?: boolean;
  barRadius?: number;
}

export const ComposedChart: ForwardRefComponent<
  ComposedChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, ComposedChartProps>(
  function ComposedChart(
    {
      series,
      curve = "monotone",
      strokeWidth = 2,
      showDots = true,
      barRadius = 4,
      ...rest
    },
    ref
  ) {
    const bars = series.filter((s) => s.type === "bar");
    return (
      <CartesianFrame
        {...rest}
        forwardedRef={ref}
        series={series}
        scale={bars.length ? "band" : "point"}
        includeZero={series.some((s) => s.type !== "line")}
        extent={rest.data.flatMap((d) =>
          series.flatMap((s) => numberAt(d, s.key) ?? [])
        )}
      >
        {(g) => {
          const zero = clamp(g.val(0), g.top, g.bottom);
          const group = g.band * 0.6;
          const width = group / Math.max(1, bars.length);
          const colorOf = (s: ComposedSeries) =>
            chartColor(g.theme, series.indexOf(s), s.color);
          const points = (s: ComposedSeries) =>
            rest.data.map((d, i) => {
              const v = numberAt(d, s.key);
              return v === null ? null : { x: g.pos(i), y: g.val(v) };
            });
          return (
            <>
              {/* areas at the back, then bars, then lines on top */}
              {series
                .filter((s) => s.type === "area")
                .map((s) => (
                  <Path
                    key={s.key}
                    color={colorOf(s)}
                    opacity={0.2}
                    path={areaPath(
                      points(s).map((p) =>
                        p ? { x: p.x, top: p.y, bottom: zero } : null
                      ),
                      curve
                    )}
                  />
                ))}
              {bars.map((s, b) =>
                rest.data.map((d, i) => {
                  const v = numberAt(d, s.key);
                  if (v === null) return null;
                  const y = clamp(g.val(v), g.top, g.bottom);
                  return (
                    <BarMark
                      key={`${s.key}-${i}`}
                      x={g.pos(i) - group / 2 + b * width}
                      y={Math.min(y, zero)}
                      width={Math.max(1, width - 2)}
                      height={Math.abs(zero - y)}
                      radius={barRadius}
                      color={colorOf(s)}
                      dimmed={g.selected !== null && g.selected !== i}
                    />
                  );
                })
              )}
              {series
                .filter((s) => s.type !== "bar")
                .map((s) => (
                  <LineMark
                    key={s.key}
                    geometry={g}
                    curve={curve}
                    strokeWidth={strokeWidth}
                    dots={showDots && s.type === "line"}
                    color={colorOf(s)}
                    points={points(s)}
                  />
                ))}
            </>
          );
        }}
      </CartesianFrame>
    );
  }
);
