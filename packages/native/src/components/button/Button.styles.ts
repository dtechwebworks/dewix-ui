import { Platform, StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import type { Theme } from "@dewix/theme";
import type { ButtonShape, ButtonSize, ButtonVariant } from "./Button.types";

export const baseStyles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    textAlign: "center",
    includeFontPadding: false,
  },
  linkText: {
    textDecorationLine: "underline",
  },
});

export function getShapeStyle(shape: ButtonShape, theme: Theme): ViewStyle {
  switch (shape) {
    case "pill":
      return { borderRadius: theme.radius.full };
    case "square":
      return { borderRadius: theme.radius.sm };
    case "default":
      return { borderRadius: theme.radius.md };
  }
}

export function getSizeStyles(
  size: ButtonSize,
  theme: Theme
): { container: ViewStyle; text: TextStyle; gap: number } {
  const fontWeight = String(
    theme.typography.fontWeight.semibold
  ) as TextStyle["fontWeight"];

  switch (size) {
    case "sm":
      return {
        container: {
          minHeight: 36,
          paddingVertical: theme.spacing.xs,
          paddingHorizontal: theme.spacing.sm,
        },
        text: {
          fontSize: theme.typography.fontSize.sm,
          fontWeight,
        },
        gap: theme.spacing.xs,
      };
    case "lg":
      return {
        container: {
          minHeight: 52,
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
        },
        text: {
          fontSize: theme.typography.fontSize.lg,
          fontWeight,
        },
        gap: theme.spacing.sm,
      };
    case "md":
      return {
        container: {
          minHeight: 44,
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        },
        text: {
          fontSize: theme.typography.fontSize.md,
          fontWeight,
        },
        gap: theme.spacing.xs,
      };
  }
}

export function getVariantStyles(
  variant: ButtonVariant,
  theme: Theme
): { container: ViewStyle; text: TextStyle; spinner: string; ripple: string } {
  const { colors, borders, shadows, mode } = theme;
  const rippleLight = "rgba(255, 255, 255, 0.24)";
  const rippleDark =
    mode === "dark" ? "rgba(255, 255, 255, 0.14)" : "rgba(17, 24, 39, 0.12)";

  const shadowStyle: ViewStyle = Platform.select({
    ios: {
      shadowColor: shadows.sm.color,
      shadowOffset: { width: shadows.sm.offsetX, height: shadows.sm.offsetY },
      shadowOpacity: shadows.sm.opacity,
      shadowRadius: shadows.sm.blurRadius,
    },
    android: { elevation: 2 },
    default: {},
  });

  switch (variant) {
    case "primary":
      return {
        container: { backgroundColor: colors.primary, ...shadowStyle },
        text: { color: colors.primaryForeground },
        spinner: colors.primaryForeground,
        ripple: rippleLight,
      };
    case "secondary":
      return {
        container: { backgroundColor: colors.secondary },
        text: { color: colors.secondaryForeground },
        spinner: colors.secondaryForeground,
        ripple: rippleDark,
      };
    case "outline":
      return {
        container: {
          backgroundColor: "transparent",
          borderWidth: borders.width.thin,
          borderColor: colors.border,
        },
        text: { color: colors.text },
        spinner: colors.text,
        ripple: rippleDark,
      };
    case "ghost":
      return {
        container: { backgroundColor: "transparent" },
        text: { color: colors.text },
        spinner: colors.text,
        ripple: rippleDark,
      };
    case "destructive":
      return {
        container: { backgroundColor: colors.error },
        text: { color: colors.primaryForeground },
        spinner: colors.primaryForeground,
        ripple: rippleLight,
      };
    case "link":
      return {
        container: {
          backgroundColor: "transparent",
          paddingHorizontal: 0,
          paddingVertical: theme.spacing.xs,
          minHeight: 0,
        },
        text: { color: colors.primary },
        spinner: colors.primary,
        ripple: "transparent",
      };
  }
}