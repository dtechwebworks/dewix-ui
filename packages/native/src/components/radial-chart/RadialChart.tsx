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
import { arcPath, clamp } from "../../utils/chart/geometry";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface RadialDatum {
  label: string;
  value: number;
  /** Value that fills the whole arc. Falls back to the chart `max`. */
  max?: number;
  color?: string;
}

export interface RadialChartProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  /** One ring per item, outermost first. */
  data: RadialDatum[];
  max?: number;
  size?: number;
  thickness?: number;
  ringGap?: number;
  /** Degrees clockwise from twelve o'clock. Use -135 and 135 for a gauge. */
  startAngle?: number;
  endAngle?: number;
  rounded?: boolean;
  trackColor?: string;
  centerLabel?: string;
  centerValue?: string;
  centerContent?: ReactNode;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const RadialChart: ForwardRefComponent<
  RadialChartProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, RadialChartProps>(
  function RadialChart(
    {
      data,
      max = 100,
      size = 200,
      thickness = 14,
      ringGap = 4,
      startAngle = 0,
      endAngle = 360,
      rounded = true,
      trackColor,
      centerLabel,
      centerValue,
      centerContent,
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
    const center = size / 2;
    const sweep = clamp(endAngle - startAngle, 0, 360);
    const cap = rounded ? "round" : "butt";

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
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={data
              .map((d) => `${d.label} ${formatValue(d.value)}`)
              .join(", ")}
            style={{ width: size, height: size }}
          >
            <Canvas style={{ width: size, height: size }}>
              {data.map((d, i) => {
                const r = center - thickness / 2 - i * (thickness + ringGap);
                if (r <= 0) return null;
                const tone = chartColor(theme, i, d.color);
                const limit = d.max ?? max;
                const filled =
                  sweep * clamp(limit ? d.value / limit : 0, 0, 1);
                return [
                  <Path
                    key={`track-${i}`}
                    path={arcPath(
                      center,
                      center,
                      r,
                      startAngle,
                      startAngle + sweep
                    )}
                    color={trackColor ?? tone}
                    opacity={trackColor ? 1 : 0.16}
                    style="stroke"
                    strokeWidth={thickness}
                    strokeCap={cap}
                  />,
                  filled > 0 ? (
                    <Path
                      key={`value-${i}`}
                      path={arcPath(
                        center,
                        center,
                        r,
                        startAngle,
                        startAngle + filled
                      )}
                      color={tone}
                      style="stroke"
                      strokeWidth={thickness}
                      strokeCap={cap}
                    />
                  ) : null,
                ];
              })}
            </Canvas>
            <View style={[StyleSheet.absoluteFill, styles.center]}>
              {centerContent ?? (
                <>
                  {centerValue ? (
                    <Text
                      style={[
                        {
                          color: colors.text,
                          fontSize: typography.fontSize.xl,
                          fontWeight: weight(typography.fontWeight.semibold),
                        },
                        textOverride({ color, fontSize, fontWeight }),
                        textStyle,
                      ]}
                    >
                      {centerValue}
                    </Text>
                  ) : null}
                  {centerLabel ? (
                    <Text
                      style={{
                        color: colors.textMuted,
                        fontSize: typography.fontSize.xs,
                      }}
                    >
                      {centerLabel}
                    </Text>
                  ) : null}
                </>
              )}
            </View>
          </View>
          {showLegend ?? data.length > 1 ? (
            <Legend
              theme={theme}
              textStyle={textStyle}
              items={data.map((d, i) => ({
                key: `${i}-${d.label}`,
                label: d.label,
                color: chartColor(theme, i, d.color),
                value: formatValue(d.value),
              }))}
            />
          ) : null}
        </View>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", alignItems: "center", gap: 12 },
  center: { alignItems: "center", justifyContent: "center" },
});
