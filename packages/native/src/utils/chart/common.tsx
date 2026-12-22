import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { useScopedTheme } from "../hooks";
import { shadowStyle, weight } from "../style";

export type ChartDatum = Record<string, string | number | null | undefined>;

export interface ChartSeries {
  key: string;
  label?: string;
  color?: string;
}

export interface LegendItem {
  key: string;
  label: string;
  color: string;
  value?: string;
}

export type ChartTheme = ReturnType<typeof useScopedTheme>["theme"];

export function chartColor(theme: ChartTheme, index: number, color?: string) {
  const { colors } = theme;
  const palette = [
    colors.primary,
    colors.success,
    colors.warning,
    "#8b5cf6",
    colors.error,
    "#14b8a6",
    "#ec4899",
    colors.info,
  ];
  return color ?? palette[index % palette.length]!;
}

export function numberAt(row: ChartDatum, key: string): number | null {
  const v = row[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function formatNumber(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1e6) return `${Number((v / 1e6).toFixed(1))}M`;
  if (abs >= 1e3) return `${Number((v / 1e3).toFixed(1))}k`;
  return String(Number(v.toFixed(2)));
}

export function Legend({
  theme,
  items,
  textStyle,
}: {
  theme: ChartTheme;
  items: LegendItem[];
  textStyle?: StyleProp<TextStyle>;
}) {
  const label = [
    { color: theme.colors.textMuted, fontSize: theme.typography.fontSize.xs },
    textStyle,
  ];
  return (
    <View style={styles.legend}>
      {items.map((item) => (
        <View key={item.key} style={styles.entry}>
          <View style={[styles.swatch, { backgroundColor: item.color }]} />
          <Text style={label}>{item.label}</Text>
          {item.value !== undefined ? (
            <Text
              style={[
                label,
                {
                  color: theme.colors.text,
                  fontWeight: weight(theme.typography.fontWeight.semibold),
                },
              ]}
            >
              {item.value}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

export function TooltipCard({
  theme,
  title,
  items,
  children,
}: {
  theme: ChartTheme;
  title?: string;
  items?: LegendItem[];
  children?: ReactNode;
}) {
  if (children) return <>{children}</>;
  return (
    <View
      style={[
        {
          padding: theme.spacing.sm,
          gap: 2,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surface,
          borderWidth: theme.borders.width.thin,
          borderColor: theme.colors.border,
        },
        shadowStyle(theme.shadows.sm, 2),
      ]}
    >
      {title ? (
        <Text
          numberOfLines={1}
          style={{
            color: theme.colors.text,
            fontSize: theme.typography.fontSize.xs,
            fontWeight: weight(theme.typography.fontWeight.semibold),
          }}
        >
          {title}
        </Text>
      ) : null}
      {items ? <Legend theme={theme} items={items} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 12, rowGap: 4 },
  entry: { flexDirection: "row", alignItems: "center", gap: 5 },
  swatch: { width: 8, height: 8, borderRadius: 4 },
});
