import { forwardRef, type ComponentRef } from "react";
import {
  Platform,
  StyleSheet,
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
} from "react-native";
import type { Theme, ThemeColors } from "@dewix/theme";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import {
  fontFamily,
  textOverride,
  weight as toWeight,
} from "../../utils/style";
import type {
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export type TextVariant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "body"
  | "bodySmall"
  | "caption"
  | "label"
  | "overline"
  | "code";

export interface TextProps extends RNTextProps, Omit<TextStyleProps, "color"> {
  variant?: TextVariant;
  /** A theme color name (e.g. "textMuted") or any color string. */
  color?: keyof ThemeColors | (string & {});
  align?: TextStyle["textAlign"];
  weight?: keyof Theme["typography"]["fontWeight"];
  /** Single line with a trailing ellipsis. */
  truncate?: boolean;
  theme?: ThemeProp;
}

function variantStyle(theme: Theme, variant: TextVariant): TextStyle {
  const {
    fontSize: f,
    fontWeight: w,
    lineHeight: lh,
    fontFamily: ff,
  } = theme.typography;
  const make = (size: number, fw: number, ratio = lh.tight): TextStyle => ({
    fontSize: size,
    fontWeight: toWeight(fw),
    lineHeight: Math.round(size * ratio),
  });
  switch (variant) {
    case "display":
      return make(f["2xl"] * 1.5, w.bold);
    case "h1":
      return make(f["2xl"] * 1.25, w.bold);
    case "h2":
      return make(f["2xl"], w.bold);
    case "h3":
      return make(f.xl, w.semibold);
    case "h4":
      return make(f.lg, w.semibold);
    case "body":
      return make(f.md, w.regular, lh.normal);
    case "bodySmall":
      return make(f.sm, w.regular, lh.normal);
    case "caption":
      return make(f.xs, w.regular, lh.normal);
    case "label":
      return make(f.sm, w.medium);
    case "overline":
      return {
        ...make(f.xs, w.semibold),
        textTransform: "uppercase" as const,
        letterSpacing: 0.8,
      };
    case "code":
      return {
        ...make(f.sm, w.regular, lh.normal),
        fontFamily: fontFamily(
          ff.mono,
          Platform.OS === "ios" ? "Menlo" : "monospace"
        ),
      };
  }
}

export const Text: ForwardRefComponent<
  TextProps,
  ComponentRef<typeof RNText>
> = forwardRef<ComponentRef<typeof RNText>, TextProps>(function Text(
  {
    variant = "body",
    color,
    align,
    weight,
    truncate,
    numberOfLines,
    theme: themeProp,
    fontSize,
    fontWeight,
    style,
    children,
    accessibilityRole,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const named =
    color !== undefined ? theme.colors[color as keyof ThemeColors] : undefined;
  const muted = variant === "caption" || variant === "overline";
  const resolvedColor =
    named ?? color ?? (muted ? theme.colors.textMuted : theme.colors.text);
  // keep line height proportional when only the font size is overridden
  const flat = StyleSheet.flatten(style);
  const customSize = flat?.fontSize ?? fontSize;
  const lineHeight =
    flat?.lineHeight === undefined && customSize !== undefined
      ? Math.round(customSize * theme.typography.lineHeight.normal)
      : undefined;
  const isHeading = variant === "display" || /^h\d$/.test(variant);

  return (
    <ThemeScope.Provider value={scope}>
      <RNText
        ref={ref}
        accessibilityRole={
          accessibilityRole ?? (isHeading ? "header" : undefined)
        }
        numberOfLines={truncate ? 1 : numberOfLines}
        ellipsizeMode="tail"
        style={[
          styles.base,
          variantStyle(theme, variant),
          { color: resolvedColor },
          align !== undefined && { textAlign: align },
          weight !== undefined && {
            fontWeight: toWeight(theme.typography.fontWeight[weight]),
          },
          textOverride({ fontSize, fontWeight }),
          lineHeight !== undefined && { lineHeight },
          style,
        ]}
        {...rest}
      >
        {children}
      </RNText>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({ base: { includeFontPadding: false } });
