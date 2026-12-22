import { forwardRef, type ComponentRef } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { chartColor, formatNumber, Legend } from "../../utils/chart/common";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface MeterSegment {
  label: string;
  value: number;
  color?: string;
}

export interface StackedMeterProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  segments: MeterSegment[];
  /** Whole track value. Anything not covered by segments stays empty. */
  total?: number;
  label?: string;
  /** Track thickness. */
  height?: number;
  gap?: number;
  trackColor?: string;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  onSegmentPress?: (segment: MeterSegment, index: number) => void;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const StackedMeter: ForwardRefComponent<
  StackedMeterProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, StackedMeterProps>(
  function StackedMeter(
    {
      segments,
      total,
      label,
      height = 12,
      gap = 2,
      trackColor,
      showLegend = true,
      formatValue = formatNumber,
      onSegmentPress,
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
    const sum = segments.reduce((n, s) => n + Math.max(0, s.value), 0);
    const whole = Math.max(total ?? sum, sum);
    const heading = [
      {
        color: colors.text,
        fontSize: typography.fontSize.sm,
        fontWeight: weight(typography.fontWeight.semibold),
      },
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
          {label ? (
            <View style={styles.header}>
              <Text style={heading}>{label}</Text>
              <Text style={heading}>
                {formatValue(sum)}
                {total !== undefined ? ` / ${formatValue(total)}` : ""}
              </Text>
            </View>
          ) : null}
          <View
            accessible={!onSegmentPress}
            accessibilityLabel={segments
              .map((s) => `${s.label} ${formatValue(s.value)}`)
              .join(", ")}
            style={[
              styles.track,
              {
                height,
                gap,
                borderRadius: theme.radius.full,
                backgroundColor: trackColor ?? colors.border,
              },
            ]}
          >
            {segments.map((s, i) =>
              s.value > 0 ? (
                <Pressable
                  key={`${i}-${s.label}`}
                  disabled={!onSegmentPress}
                  onPress={() => onSegmentPress?.(s, i)}
                  hitSlop={{ top: 16, bottom: 16 }}
                  accessibilityRole={onSegmentPress ? "button" : undefined}
                  accessibilityLabel={`${s.label} ${formatValue(s.value)}`}
                  style={{
                    flexGrow: s.value,
                    flexShrink: 1,
                    flexBasis: 0,
                    backgroundColor: chartColor(theme, i, s.color),
                  }}
                />
              ) : null
            )}
            {whole > sum ? (
              <View style={{ flexGrow: whole - sum, flexBasis: 0 }} />
            ) : null}
          </View>
          {showLegend ? (
            <Legend
              theme={theme}
              textStyle={textStyle}
              items={segments.map((s, i) => ({
                key: `${i}-${s.label}`,
                label: s.label,
                color: chartColor(theme, i, s.color),
                value: formatValue(s.value),
              }))}
            />
          ) : null}
        </View>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", gap: 8 },
  header: { flexDirection: "row", justifyContent: "space-between" },
  track: { flexDirection: "row", overflow: "hidden" },
});
