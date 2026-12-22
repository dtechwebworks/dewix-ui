import { forwardRef, type ComponentRef } from "react";
import type { View } from "react-native";
import {
  CartesianFrame,
  type CartesianChartProps,
} from "../../utils/chart/CartesianFrame";
import {
  chartColor,
  numberAt,
  type ChartSeries,
} from "../../utils/chart/common";
import { clamp, stack } from "../../utils/chart/geometry";
import { BarMark } from "../../utils/chart/marks";
import type { ForwardRefComponent } from "../../utils/types";

export interface BarChartProps extends CartesianChartProps {
  series: ChartSeries[];
  /** How several series share a category. */
  mode?: "grouped" | "stacked";
  horizontal?: boolean;
  barRadius?: number;
  /** Fraction of each category slot left empty, 0 to 0.9. */
  categoryGap?: number;
}

export const BarChart: ForwardRefComponent<
  BarChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, BarChartProps>(function BarChart(
  {
    series,
    mode = "grouped",
    horizontal = false,
    barRadius = 4,
    categoryGap = 0.3,
    ...rest
  },
  ref
) {
  const stacked = mode === "stacked";
  const values = series.map((s) => rest.data.map((d) => numberAt(d, s.key)));
  const layers = stacked
    ? stack(values)
    : values.map((list) =>
        list.map((v) => (v === null ? null : { from: 0, to: v }))
      );

  return (
    <CartesianFrame
      {...rest}
      forwardedRef={ref}
      series={series}
      horizontal={horizontal}
      scale="band"
      includeZero
      extent={layers.flatMap((l) => l.flatMap((p) => (p ? [p.to] : [])))}
    >
      {(g) => {
        const group = g.band * (1 - clamp(categoryGap, 0, 0.9));
        const thickness = stacked ? group : group / Math.max(1, series.length);
        const low = horizontal ? g.left : g.top;
        const high = horizontal ? g.right : g.bottom;
        return layers.map((layer, s) =>
          layer.map((p, i) => {
            if (!p) return null;
            const a = clamp(g.val(p.from), low, high);
            const b = clamp(g.val(p.to), low, high);
            const along =
              g.pos(i) - group / 2 + (stacked ? 0 : s * thickness);
            const side = Math.max(1, thickness - (stacked ? 0 : 2));
            const size = Math.abs(a - b);
            return (
              <BarMark
                key={`${series[s]!.key}-${i}`}
                x={horizontal ? Math.min(a, b) : along}
                y={horizontal ? along : Math.min(a, b)}
                width={horizontal ? size : side}
                height={horizontal ? side : size}
                radius={stacked ? 0 : barRadius}
                color={chartColor(g.theme, s, series[s]!.color)}
                dimmed={g.selected !== null && g.selected !== i}
              />
            );
          })
        );
      }}
    </CartesianFrame>
  );
});
