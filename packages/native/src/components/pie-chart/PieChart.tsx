import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { Canvas, Path } from "../../utils/chart/draw";
import {
  chartColor,
  formatNumber,
  Legend,
} from "../../utils/chart/common";
import { angleAt, slicePath } from "../../utils/chart/geometry";
import { usePlotTouch } from "../../utils/chart/usePlotTouch";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface PieDatum {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  data: PieDatum[];
  variant?: "pie" | "donut" | "segmented";
  /** Diameter. */
  size?: number;
  /** Hole size as a fraction of the radius, for donut variants. */
  innerRadius?: number;
  /** Replaces the default total or selection text in a donut hole. */
  centerContent?: ReactNode;
  selectedIndex?: number | null;
  onSelectedIndexChange?: (index: number | null) => void;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const PieChart: ForwardRefComponent<
  PieChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, PieChartProps>(function PieChart(
  {
    data,
    variant = "pie",
    size = 200,
    innerRadius = 0.64,
    centerContent,
    selectedIndex,
    onSelectedIndexChange,
    showLegend = true,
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
  const [selected, setSelected] = useControllableState<number | null>(
    selectedIndex,
    null,
    onSelectedIndexChange
  );
  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0);
  const center = size / 2;
  const outer = center - 6;
  const inner = variant === "pie" ? 0 : outer * innerRadius;
  const gap =
    variant === "segmented" && data.filter((d) => d.value > 0).length > 1
      ? 3
      : 0;

  let angle = 0;
  const slices = data.map((d, i) => {
    const sweep = total ? (Math.max(0, d.value) / total) * 360 : 0;
    const start = angle;
    angle += sweep;
    return {
      start,
      end: angle,
      sweep,
      color: chartColor(theme, i, d.color),
    };
  });

  const touch = usePlotTouch(
    (x, y) => {
      const distance = Math.hypot(x - center, y - center);
      if (distance > center || distance < inner) return;
      const a = angleAt(center, center, x, y);
      const hit = slices.findIndex((s) => a >= s.start && a < s.end);
      if (hit >= 0 && hit !== selected) setSelected(hit);
    },
    () => {}
  );

  const current = selected === null ? undefined : data[selected];
  const text = [
    { color: colors.textMuted, fontSize: typography.fontSize.xs },
    textStyle,
  ];
  const percent = (v: number) =>
    total ? `${Math.round((Math.max(0, v) / total) * 100)}%` : "0%";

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
          <Canvas style={{ width: size, height: size }}>
            {!total ? (
              <Path
                path={slicePath(center, center, outer, inner, 0, 360)}
                color={colors.border}
              />
            ) : (
              slices.map((s, i) =>
                s.sweep > 0 ? (
                  <Path
                    key={i}
                    path={slicePath(
                      center,
                      center,
                      i === selected ? outer + 5 : outer,
                      inner,
                      s.start + Math.min(gap, s.sweep) / 2,
                      s.end - Math.min(gap, s.sweep) / 2
                    )}
                    color={s.color}
                    opacity={selected === null || selected === i ? 1 : 0.45}
                  />
                ) : null
              )
            )}
          </Canvas>
          {inner > 0 ? (
            <View style={[StyleSheet.absoluteFill, styles.center]}>
              {centerContent ?? (
                <>
                  <Text
                    style={[
                      {
                        color: colors.text,
                        fontSize: typography.fontSize.xl,
                        fontWeight: weight(typography.fontWeight.semibold),
                      },
                      textOverride({ color, fontSize, fontWeight }),
                    ]}
                  >
                    {formatValue(current ? current.value : total)}
                  </Text>
                  <Text style={text}>{current?.label ?? "Total"}</Text>
                </>
              )}
            </View>
          ) : null}
          <View
            {...touch}
            accessible
            accessibilityRole="image"
            accessibilityLabel={data
              .map((d) => `${d.label} ${percent(d.value)}`)
              .join(", ")}
            style={StyleSheet.absoluteFill}
          />
        </View>
        {showLegend ? (
          <Legend
            theme={theme}
            textStyle={textStyle}
            items={data.map((d, i) => ({
              key: `${i}-${d.label}`,
              label: d.label,
              color: slices[i]!.color,
              value: percent(d.value),
            }))}
          />
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", alignItems: "center", gap: 12 },
  center: { alignItems: "center", justifyContent: "center" },
});
