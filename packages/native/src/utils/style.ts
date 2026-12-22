import { Platform, type TextStyle, type ViewStyle } from "react-native";
import type { Theme, ThemeRadius, ThemeShadow } from "@dewix/theme";
import type {
  BoxStyleProps,
  TextStyleProps,
  ToneColor,
  ToneVariant,
} from "./types";

export const weight = (value: number) =>
  String(value) as TextStyle["fontWeight"];

export function resolveRadius(
  theme: Theme,
  value: number | keyof ThemeRadius | undefined
) {
  if (value === undefined) return undefined;
  return typeof value === "number" ? value : theme.radius[value];
}

export function shadowStyle(
  shadow: ThemeShadow,
  androidElevation: number
): ViewStyle {
  return (
    Platform.select<ViewStyle>({
      ios: {
        shadowColor: shadow.color,
        shadowOffset: { width: shadow.offsetX, height: shadow.offsetY },
        shadowOpacity: shadow.opacity,
        shadowRadius: shadow.blurRadius,
      },
      android: { elevation: androidElevation },
      default: {},
    }) ?? {}
  );
}

export function elevationStyle(
  theme: Theme,
  elevation: number | undefined
): ViewStyle {
  if (elevation === undefined) return {};
  if (elevation === 0) return { elevation: 0, shadowOpacity: 0 };
  return shadowStyle(
    {
      ...theme.shadows.sm,
      offsetX: 0,
      offsetY: Math.max(1, Math.round(elevation / 2)),
      opacity: Math.min(0.35, 0.08 + elevation * 0.025),
      blurRadius: elevation * 1.2,
    },
    elevation
  );
}

/** Only sets the keys that were provided, so variant styles survive. */
export function boxStyle(theme: Theme, p: BoxStyleProps): ViewStyle {
  const r = resolveRadius(theme, p.radius);
  return {
    ...(p.bg !== undefined && { backgroundColor: p.bg }),
    ...(p.borderColor !== undefined && { borderColor: p.borderColor }),
    ...(p.borderWidth !== undefined && { borderWidth: p.borderWidth }),
    ...(r !== undefined && { borderRadius: r }),
    ...(p.px !== undefined && { paddingHorizontal: p.px }),
    ...(p.py !== undefined && { paddingVertical: p.py }),
    ...elevationStyle(theme, p.elevation),
  };
}

export function textOverride(p: TextStyleProps): TextStyle {
  return {
    ...(p.color !== undefined && { color: p.color }),
    ...(p.fontSize !== undefined && { fontSize: p.fontSize }),
    ...(p.fontWeight !== undefined && { fontWeight: p.fontWeight }),
  };
}

/** Adds alpha to a #rgb / #rrggbb theme color. Other formats fall back to transparent. */
export function withAlpha(color: string, alpha: number) {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1];
  if (!hex) return "transparent";
  const full = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export const rippleFor = (theme: Theme) =>
  theme.mode === "dark"
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(17, 24, 39, 0.12)";
export const backdropColor = "rgba(0, 0, 0, 0.5)";

/** theme.typography holds CSS font stacks, which React Native cannot parse. */
export function fontFamily(stack: string, fallback?: string) {
  return stack.includes(",") ? fallback : stack;
}

export function getTone(theme: Theme, color: ToneColor, variant: ToneVariant) {
  const base = theme.colors[color];
  if (variant === "solid") {
    const fg =
      color === "secondary"
        ? theme.colors.secondaryForeground
        : theme.colors.primaryForeground;
    return { bg: base, fg, border: base };
  }
  if (variant === "subtle")
    return { bg: withAlpha(base, 0.14), fg: base, border: "transparent" };
  return { bg: "transparent", fg: base, border: base };
}
