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
import type { Curve } from "../../utils/chart/geometry";
import { LineMark } from "../../utils/chart/marks";
import type { ForwardRefComponent } from "../../utils/types";

export interface LineChartProps extends CartesianChartProps {
  series: ChartSeries[];
  curve?: Curve;
  strokeWidth?: number;
  showDots?: boolean;
  /** Compact trend line without axes, grid, legend or touch. */
  sparkline?: boolean;
}

export const LineChart: ForwardRefComponent<
  LineChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, LineChartProps>(function LineChart(
  {
    series,
    curve = "monotone",
    strokeWidth = 2,
    showDots = false,
    sparkline = false,
    height,
    ...rest
  },
  ref
) {
  const extent = rest.data.flatMap((d) =>
    series.flatMap((s) => numberAt(d, s.key) ?? [])
  );
  const compact = sparkline
    ? {
        showGrid: false,
        showXAxis: false,
        showYAxis: false,
        showLegend: false,
        interactive: false,
        // hug the data: a sparkline shows shape, not absolute values
        yDomain: extent.length
          ? ([Math.min(...extent), Math.max(...extent)] as [number, number])
          : undefined,
      }
    : null;

  return (
    <CartesianFrame
      {...rest}
      {...compact}
      height={height ?? (sparkline ? 48 : 220)}
      forwardedRef={ref}
      series={series}
      extent={extent}
    >
      {(g) =>
        series.map((s, index) => (
          <LineMark
            key={s.key}
            geometry={g}
            curve={curve}
            strokeWidth={strokeWidth}
            dots={showDots}
            color={chartColor(g.theme, index, s.color)}
            points={rest.data.map((d, i) => {
              const v = numberAt(d, s.key);
              return v === null ? null : { x: g.pos(i), y: g.val(v) };
            })}
          />
        ))
      }
    </CartesianFrame>
  );
});
