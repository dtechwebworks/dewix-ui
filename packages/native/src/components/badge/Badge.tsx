import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { boxStyle, getTone, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
  ToneColor,
  ToneVariant,
} from "../../utils/types";

export type BadgeVariant = ToneVariant;
export type BadgeColor = ToneColor;
export type BadgeSize = ComponentSize;

export interface BadgeProps
  extends ViewProps,
    BoxStyleProps,
    Omit<TextStyleProps, "color"> {
  label?: string | number;
  children?: ReactNode;
  variant?: BadgeVariant;
  colorScheme?: BadgeColor;
  /** Text color override. */
  color?: string;
  size?: BadgeSize;
  /** A small status dot with no content. */
  dot?: boolean;
  pill?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const Badge: ForwardRefComponent<
  BadgeProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, BadgeProps>(function Badge(
  {
    label,
    children,
    variant = "solid",
    colorScheme = "primary",
    size = "md",
    dot = false,
    pill = false,
    leftIcon,
    rightIcon,
    theme: themeProp,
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
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const tone = getTone(theme, colorScheme, variant);
  const box = boxStyle(theme, {
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
  });
  const dims = {
    sm: {
      height: 18,
      dot: 6,
      pad: theme.spacing.xs + 2,
      font: theme.typography.fontSize.xs - 2,
    },
    md: {
      height: 22,
      dot: 8,
      pad: theme.spacing.sm,
      font: theme.typography.fontSize.xs,
    },
    lg: {
      height: 28,
      dot: 12,
      pad: theme.spacing.sm + 2,
      font: theme.typography.fontSize.sm,
    },
  }[size];

  if (dot) {
    return (
      <View
        ref={ref}
        accessible={!!accessibilityLabel}
        accessibilityLabel={accessibilityLabel}
        style={[
          {
            width: dims.dot,
            height: dims.dot,
            borderRadius: theme.radius.full,
            backgroundColor: theme.colors[colorScheme],
          },
          box,
          style,
        ]}
        {...rest}
      />
    );
  }

  const content = children ?? label;
  return (
    <View
      ref={ref}
      accessible
      accessibilityLabel={
        accessibilityLabel ?? (label !== undefined ? String(label) : undefined)
      }
      style={[
        styles.root,
        {
          minHeight: dims.height,
          minWidth: dims.height,
          paddingHorizontal: dims.pad,
          gap: theme.spacing.xs,
          borderRadius: pill ? theme.radius.full : theme.radius.sm,
          backgroundColor: tone.bg,
          borderColor: tone.border,
          borderWidth: theme.borders.width.thin,
        },
        box,
        style,
      ]}
      {...rest}
    >
      {leftIcon}
      {typeof content === "string" || typeof content === "number" ? (
        <Text
          numberOfLines={1}
          style={[
            styles.text,
            {
              color: tone.fg,
              fontSize: dims.font,
              fontWeight: weight(theme.typography.fontWeight.semibold),
            },
            textOverride({ color, fontSize, fontWeight }),
            textStyle,
          ]}
        >
          {content}
        </Text>
      ) : (
        content
      )}
      {rightIcon}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  text: { includeFontPadding: false },
});
