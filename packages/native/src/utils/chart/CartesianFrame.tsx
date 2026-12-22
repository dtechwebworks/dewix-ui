import {
  useState,
  type ComponentRef,
  type ForwardedRef,
  type ReactNode,
} from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { Canvas, Line, vec } from "./draw";
import { ThemeScope, useScopedTheme } from "../hooks";
import { boxStyle, textOverride } from "../style";
import type { BoxStyleProps, TextStyleProps, ThemeProp } from "../types";
import {
  chartColor,
  formatNumber,
  Legend,
  numberAt,
  TooltipCard,
  type ChartDatum,
  type ChartSeries,
  type ChartTheme,
  type LegendItem,
} from "./common";
import { clamp, niceTicks } from "./geometry";
import { usePlotTouch } from "./usePlotTouch";

export interface TooltipInfo {
  index: number;
  label: string;
  datum: ChartDatum;
  items: LegendItem[];
}

export interface CartesianChartProps
  extends Omit<ViewProps, "children">,
    BoxStyleProps,
    TextStyleProps {
  data: ChartDatum[];
  /** Field used for the category labels. */
  xKey: string;
  height?: number;
  showGrid?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  /** Defaults to true with two or more series. */
  showLegend?: boolean;
  /** Fixes the value axis instead of fitting it to the data. */
  yDomain?: [number, number];
  yTickCount?: number;
  formatX?: (label: string) => string;
  formatY?: (value: number) => string;
  /** Press and drag to inspect values. */
  interactive?: boolean;
  renderTooltip?: (info: TooltipInfo) => ReactNode;
  onSelect?: (index: number | null) => void;
  emptyText?: string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export interface PlotGeometry {
  theme: ChartTheme;
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** Center of a category along the category axis. */
  pos: (index: number) => number;
  /** Pixel position of a value along the value axis. */
  val: (value: number) => number;
  /** Space given to each category. */
  band: number;
  selected: number | null;
}

interface FrameProps extends CartesianChartProps {
  series: ChartSeries[];
  /** Smallest and largest value the marks will reach. */
  extent: number[];
  includeZero?: boolean;
  /** `band` leaves half a slot at each end, for bars. */
  scale?: "point" | "band";
  horizontal?: boolean;
  forwardedRef?: ForwardedRef<ComponentRef<typeof View>>;
  children: (geometry: PlotGeometry) => ReactNode;
}

const TOOLTIP_WIDTH = 148;

export function CartesianFrame({
  data,
  xKey,
  series,
  extent,
  includeZero = false,
  scale = "point",
  horizontal = false,
  height = 220,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  showLegend,
  yDomain,
  yTickCount = 4,
  formatX = (label) => label,
  formatY = formatNumber,
  interactive = true,
  renderTooltip,
  onSelect,
  emptyText = "No data",
  theme: themeProp,
  textStyle,
  bg,
  borderColor,
  borderWidth,
  radius,
  elevation,
  px,
  py,
  color,
  fontSize,
  fontWeight,
  style,
  forwardedRef,
  children,
  ...rest
}: FrameProps) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, typography } = theme;
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const count = data.length;
  const selected = active !== null && active < count ? active : null;

  const values = includeZero ? [...extent, 0] : extent;
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const ticks = yDomain
    ? niceTicks(yDomain[0], yDomain[1], yTickCount).filter(
        (t) => t >= yDomain[0] && t <= yDomain[1]
      )
    : niceTicks(min, max, yTickCount);
  const domain = yDomain ?? [ticks[0]!, ticks[ticks.length - 1]!];
  const span = domain[1] - domain[0] || 1;

  const size = typography.fontSize.xs;
  const labels = data.map((row) => formatX(String(row[xKey] ?? "")));
  const textWidth = (list: string[]) =>
    Math.max(0, ...list.map((s) => s.length)) * size * 0.6 + 8;

  const showCategories = horizontal ? showYAxis : showXAxis;
  const showValues = horizontal ? showXAxis : showYAxis;
  const leftLabels = horizontal ? labels : ticks.map(formatY);
  const hasLeft = horizontal ? showCategories : showValues;
  const left = hasLeft ? Math.min(96, textWidth(leftLabels)) : 4;
  const right = width - (horizontal && showValues ? 16 : 6);
  const top = 6;
  const bottom =
    height - ((horizontal ? showValues : showCategories) ? size + 12 : 6);

  const length = horizontal ? bottom - top : right - left;
  const start = horizontal ? top : left;
  const band =
    scale === "band"
      ? length / Math.max(1, count)
      : length / Math.max(1, count - 1);
  const pos = (i: number) => {
    if (scale === "band") return start + band * (i + 0.5);
    return count < 2 ? start + length / 2 : start + band * i;
  };
  const val = (v: number) => {
    const t = (v - domain[0]) / span;
    return horizontal
      ? left + t * (right - left)
      : bottom - t * (bottom - top);
  };

  const select = (next: number | null) => {
    if (next === active) return;
    setActive(next);
    onSelect?.(next);
  };
  const touch = usePlotTouch(
    (x, y) => {
      if (!count) return;
      const at = horizontal ? y : x;
      const raw =
        scale === "band"
          ? Math.floor((at - start) / band)
          : Math.round((at - start) / (band || 1));
      select(clamp(raw, 0, count - 1));
    },
    () => select(null),
    interactive
  );

  const resolved = series.map((s, i) => ({
    key: s.key,
    label: s.label ?? s.key,
    color: chartColor(theme, i, s.color),
  }));
  const info: TooltipInfo | null =
    selected === null
      ? null
      : {
          index: selected,
          label: labels[selected]!,
          datum: data[selected]!,
          items: resolved.map((s) => {
            const v = numberAt(data[selected]!, s.key);
            return { ...s, value: v === null ? "–" : formatY(v) };
          }),
        };

  const tick = [
    styles.label,
    { color: colors.textMuted, fontSize: size },
    textOverride({ color, fontSize, fontWeight }),
    textStyle,
  ];
  const slot = Math.min(80, textWidth(labels));
  const every = Math.max(1, Math.ceil((count * slot) / Math.max(1, length)));
  const lineHeight = size + 4;

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={forwardedRef}
        style={[
          styles.root,
          boxStyle(theme, {
            bg,
            borderColor,
            borderWidth,
            radius,
            elevation,
            px,
            py,
          }),
          style,
        ]}
        {...rest}
      >
        <View
          style={{ height }}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        >
          {!count ? (
            <View style={styles.empty}>
              <Text style={tick}>{emptyText}</Text>
            </View>
          ) : width > 0 ? (
            <>
              <Canvas style={{ width, height }}>
                {showGrid
                  ? ticks.map((t) => (
                      <Line
                        key={t}
                        p1={
                          horizontal ? vec(val(t), top) : vec(left, val(t))
                        }
                        p2={
                          horizontal ? vec(val(t), bottom) : vec(right, val(t))
                        }
                        color={colors.border}
                        strokeWidth={1}
                      />
                    ))
                  : null}
                {selected !== null && !horizontal && scale === "point" ? (
                  <Line
                    p1={vec(pos(selected), top)}
                    p2={vec(pos(selected), bottom)}
                    color={colors.textMuted}
                    strokeWidth={1}
                  />
                ) : null}
                {children({
                  theme,
                  left,
                  top,
                  right,
                  bottom,
                  pos,
                  val,
                  band,
                  selected,
                })}
              </Canvas>
              {showValues
                ? ticks.map((t) => (
                    <Text
                      key={t}
                      numberOfLines={1}
                      style={[
                        tick,
                        horizontal
                          ? {
                              top: bottom + 6,
                              left: val(t) - 24,
                              width: 48,
                              textAlign: "center",
                            }
                          : {
                              top: val(t) - lineHeight / 2,
                              left: 0,
                              width: left - 6,
                              textAlign: "right",
                            },
                      ]}
                    >
                      {formatY(t)}
                    </Text>
                  ))
                : null}
              {showCategories
                ? labels.map((label, i) =>
                    !horizontal && i % every ? null : (
                      <Text
                        key={i}
                        numberOfLines={1}
                        style={[
                          tick,
                          horizontal
                            ? {
                                top: pos(i) - lineHeight / 2,
                                left: 0,
                                width: left - 6,
                                textAlign: "right",
                              }
                            : {
                                top: bottom + 6,
                                left: clamp(pos(i) - slot / 2, 0, width - slot),
                                width: slot,
                                textAlign: "center",
                              },
                        ]}
                      >
                        {label}
                      </Text>
                    )
                  )
                : null}
              <View
                {...touch}
                accessible
                accessibilityRole="image"
                accessibilityLabel={`Chart with ${count} points: ${resolved
                  .map((s) => s.label)
                  .join(", ")}`}
                style={StyleSheet.absoluteFill}
              />
              {info ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.tooltip,
                    horizontal
                      ? {
                          right: 0,
                          top: clamp(pos(info.index) - 24, 0, height - 80),
                        }
                      : {
                          top: 0,
                          left: clamp(
                            pos(info.index) > width / 2
                              ? pos(info.index) - TOOLTIP_WIDTH - 8
                              : pos(info.index) + 8,
                            0,
                            Math.max(0, width - TOOLTIP_WIDTH)
                          ),
                        },
                  ]}
                >
                  <TooltipCard
                    theme={theme}
                    title={info.label}
                    items={info.items}
                  >
                    {renderTooltip?.(info)}
                  </TooltipCard>
                </View>
              ) : null}
            </>
          ) : null}
        </View>
        {(showLegend ?? series.length > 1) && count ? (
          <Legend theme={theme} items={resolved} textStyle={textStyle} />
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", gap: 8 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: { position: "absolute", includeFontPadding: false },
  tooltip: { position: "absolute", width: TOOLTIP_WIDTH },
});
