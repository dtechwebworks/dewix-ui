import { forwardRef, type ComponentRef } from "react";
import type { View } from "react-native";
import { Path, vec } from "../../utils/chart/draw";
import {
  CartesianFrame,
  type CartesianChartProps,
} from "../../utils/chart/CartesianFrame";
import {
  chartColor,
  numberAt,
  type ChartSeries,
} from "../../utils/chart/common";
import { areaPath, clamp, stack, type Curve } from "../../utils/chart/geometry";
import { LineMark } from "../../utils/chart/marks";
import { withAlpha } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";

export interface AreaBand {
  lowerKey: string;
  upperKey: string;
  color?: string;
}

export interface AreaChartProps extends CartesianChartProps {
  series: ChartSeries[];
  /** Stack series to show each contribution to the total. */
  stacked?: boolean;
  /** Confidence or range band drawn behind the series. */
  band?: AreaBand;
  curve?: Curve;
  strokeWidth?: number;
  showDots?: boolean;
  fillOpacity?: number;
}

export const AreaChart: ForwardRefComponent<
  AreaChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AreaChartProps>(function AreaChart(
  {
    series,
    stacked = false,
    band,
    curve = "monotone",
    strokeWidth = 2,
    showDots = false,
    fillOpacity = 0.35,
    ...rest
  },
  ref
) {
  const values = series.map((s) => rest.data.map((d) => numberAt(d, s.key)));
  const layers = stacked
    ? stack(values)
    : values.map((list) =>
        list.map((v) => (v === null ? null : { from: 0, to: v }))
      );
  const extent = layers.flatMap((l) => l.flatMap((p) => (p ? [p.to] : [])));
  if (band) {
    for (const d of rest.data) {
      for (const key of [band.lowerKey, band.upperKey]) {
        const v = numberAt(d, key);
        if (v !== null) extent.push(v);
      }
    }
  }

  return (
    <CartesianFrame
      {...rest}
      forwardedRef={ref}
      series={series}
      extent={extent}
      includeZero={!band || stacked}
    >
      {(g) => {
        const zero = clamp(g.val(0), g.top, g.bottom);
        return (
          <>
            {band ? (
              <Path
                path={areaPath(
                  rest.data.map((d, i) => {
                    const low = numberAt(d, band.lowerKey);
                    const high = numberAt(d, band.upperKey);
                    return low === null || high === null
                      ? null
                      : { x: g.pos(i), top: g.val(high), bottom: g.val(low) };
                  }),
                  curve
                )}
                color={chartColor(g.theme, 0, band.color)}
                opacity={0.18}
              />
            ) : null}
            {(fillOpacity > 0 ? layers : []).map((layer, s) => {
              const color = chartColor(g.theme, s, series[s]!.color);
              const shape = layer.map((p, i) =>
                p
                  ? {
                      x: g.pos(i),
                      top: g.val(p.to),
                      bottom: stacked ? g.val(p.from) : zero,
                    }
                  : null
              );
              return (
                <Path
                  key={series[s]!.key}
                  path={areaPath(shape, curve)}
                  color={color}
                  step={3}
                  fade={{
                    top: g.top,
                    bottom: g.bottom,
                    from: fillOpacity,
                    to: stacked ? fillOpacity : 0.02,
                    bands: stacked ? 1 : 6,
                  }}
                />
              );
            })}
            {layers.map((layer, s) => (
              <LineMark
                key={series[s]!.key}
                geometry={g}
                curve={curve}
                strokeWidth={strokeWidth}
                dots={showDots}
                color={chartColor(g.theme, s, series[s]!.color)}
                points={layer.map((p, i) =>
                  p ? { x: g.pos(i), y: g.val(p.to) } : null
                )}
              />
            ))}
          </>
        );
      }}
    </CartesianFrame>
  );
});
