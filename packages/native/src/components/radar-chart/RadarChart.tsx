import { forwardRef, useState, type ComponentRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { Canvas, Circle, Path } from "../../utils/chart/draw";
import {
  chartColor,
  formatNumber,
  Legend,
  numberAt,
  TooltipCard,
  type ChartDatum,
  type ChartSeries,
} from "../../utils/chart/common";
import {
  angleAt,
  clamp,
  linePath,
  polar,
} from "../../utils/chart/geometry";
import { usePlotTouch } from "../../utils/chart/usePlotTouch";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface RadarChartProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  /** One row per axis. */
  data: ChartDatum[];
  /** Field that names each axis. */
  labelKey: string;
  series: ChartSeries[];
  /** Outer ring value. Defaults to the largest value. */
  max?: number;
  levels?: number;
  size?: number;
  fillOpacity?: number;
  showDots?: boolean;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

const LABEL_WIDTH = 64;

export const RadarChart: ForwardRefComponent<
  RadarChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, RadarChartProps>(function RadarChart(
  {
    data,
    labelKey,
    series,
    max,
    levels = 4,
    size = 260,
    fillOpacity = 0.22,
    showDots = true,
    showLegend,
    formatValue = formatNumber,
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
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, typography } = theme;
  const [active, setActive] = useState<number | null>(null);
  const count = data.length;
  const selected = active !== null && active < count ? active : null;
  const center = size / 2;
  const reach = center - LABEL_WIDTH / 2 - 4;
  const limit =
    max ??
    Math.max(
      1,
      ...data.flatMap((d) => series.flatMap((s) => numberAt(d, s.key) ?? []))
    );
  const step = 360 / Math.max(1, count);
  const vertex = (i: number, r: number) => polar(center, center, r, i * step);
  const ring = (radii: number[]) =>
    `${linePath(radii.map((r, i) => vertex(i, r)))}Z`;

  const touch = usePlotTouch(
    (x, y) => {
      const a = angleAt(center, center, x, y);
      setActive(Math.round(a / step) % Math.max(1, count));
    },
    () => setActive(null),
    count > 0
  );

  const resolved = series.map((s, i) => ({
    key: s.key,
    label: s.label ?? s.key,
    color: chartColor(theme, i, s.color),
  }));
  const label = [
    styles.label,
    { color: colors.textMuted, fontSize: typography.fontSize.xs },
    textOverride({ color, fontSize, fontWeight }),
    textStyle,
  ];

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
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
        <View style={{ width: size, height: size }}>
          {count >= 3 ? (
            <Canvas style={{ width: size, height: size }}>
              {Array.from({ length: levels }, (_, level) => (
                <Path
                  key={level}
                  path={ring(data.map(() => (reach * (level + 1)) / levels))}
                  color={colors.border}
                  style="stroke"
                  strokeWidth={1}
                />
              ))}
              {data.map((_, i) => (
                <Path
                  key={i}
                  path={linePath([{ x: center, y: center }, vertex(i, reach)])}
                  color={i === selected ? colors.textMuted : colors.border}
                  style="stroke"
                  strokeWidth={1}
                />
              ))}
              {resolved.map((s) => {
                const radii = data.map(
                  (d) =>
                    reach * clamp((numberAt(d, s.key) ?? 0) / limit, 0, 1)
                );
                const path = ring(radii);
                return [
                  <Path
                    key={`fill-${s.key}`}
                    path={path}
                    color={s.color}
                    opacity={fillOpacity}
                  />,
                  <Path
                    key={`line-${s.key}`}
                    path={path}
                    color={s.color}
                    style="stroke"
                    strokeWidth={2}
                    strokeJoin="round"
                  />,
                  ...radii.map((r, i) => {
                    if (!showDots && i !== selected) return null;
                    const p = vertex(i, r);
                    return (
                      <Circle
                        key={`${s.key}-${i}`}
                        cx={p.x}
                        cy={p.y}
                        r={i === selected ? 5 : 3}
                        color={s.color}
                      />
                    );
                  }),
                ];
              })}
            </Canvas>
          ) : (
            <Text style={label}>Radar charts need at least 3 axes</Text>
          )}
          {count >= 3
            ? data.map((d, i) => {
                const p = vertex(i, reach + 16);
                return (
                  <Text
                    key={i}
                    numberOfLines={1}
                    style={[
                      label,
                      { left: p.x - LABEL_WIDTH / 2, top: p.y - 8 },
                    ]}
                  >
                    {String(d[labelKey] ?? "")}
                  </Text>
                );
              })
            : null}
          <View
            {...touch}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Radar chart: ${resolved
              .map((s) => s.label)
              .join(", ")}`}
            style={StyleSheet.absoluteFill}
          />
          {selected !== null ? (
            <View pointerEvents="none" style={styles.tooltip}>
              <TooltipCard
                theme={theme}
                title={String(data[selected]![labelKey] ?? "")}
                items={resolved.map((s) => {
                  const v = numberAt(data[selected]!, s.key);
                  return { ...s, value: v === null ? "–" : formatValue(v) };
                })}
              />
            </View>
          ) : null}
        </View>
        {showLegend ?? series.length > 1 ? (
          <Legend theme={theme} items={resolved} textStyle={textStyle} />
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", alignItems: "center", gap: 8 },
  label: { position: "absolute", width: LABEL_WIDTH, textAlign: "center" },
  tooltip: { position: "absolute", top: 0, left: 0, maxWidth: 140 },
});
