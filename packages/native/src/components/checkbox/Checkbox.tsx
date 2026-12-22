import { forwardRef, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { CheckMark } from "../../utils/marks";
import { boxStyle, rippleFor, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface CheckboxProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps,
    TextStyleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  label?: string;
  description?: string;
  /** `true` for a red box, or a message to show under it. */
  error?: boolean | string;
  size?: ComponentSize;
  /** `color` is the checked fill color. */
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Checkbox: ForwardRefComponent<
  CheckboxProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, CheckboxProps>(function Checkbox(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    indeterminate = false,
    label,
    description,
    error,
    size = "md",
    disabled,
    onPress,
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
    contentStyle,
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [isChecked, setChecked] = useControllableState(
    checked,
    defaultChecked,
    onCheckedChange
  );
  const active = isChecked || indeterminate;
  const accent = color ?? (error ? colors.error : colors.primary);
  const box = { sm: 16, md: 20, lg: 24 }[size];
  const font = {
    sm: typography.fontSize.sm,
    md: typography.fontSize.md,
    lg: typography.fontSize.lg,
  }[size];

  return (
    <Pressable
      ref={ref}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={typeof error === "string" ? error : description}
      accessibilityState={{
        checked: indeterminate ? "mixed" : isChecked,
        disabled: !!disabled,
      }}
      disabled={disabled}
      hitSlop={label ? 0 : (44 - box) / 2}
      android_ripple={label ? { color: rippleFor(theme) } : undefined}
      onPress={(e) => {
        setChecked(indeterminate ? true : !isChecked);
        onPress?.(e);
      }}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.sm,
          minHeight: label ? 44 : box,
          paddingHorizontal: px,
          paddingVertical: py,
        },
        pressed && Platform.OS === "ios" && { opacity: 0.7 },
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <View
        style={[
          styles.box,
          {
            width: box,
            height: box,
            borderRadius: theme.radius.sm,
            borderWidth: theme.borders.width.medium,
            borderColor: active || error ? accent : colors.border,
            backgroundColor: active ? accent : "transparent",
          },
          boxStyle(theme, { bg, borderColor, borderWidth, radius, elevation }),
        ]}
      >
        {indeterminate ? (
          <View
            style={{
              width: box * 0.5,
              height: 2,
              backgroundColor: colors.primaryForeground,
            }}
          />
        ) : isChecked ? (
          <CheckMark size={box} color={colors.primaryForeground} />
        ) : null}
      </View>
      {label || description || typeof error === "string" ? (
        <View style={[styles.copy, contentStyle]}>
          {label ? (
            <Text
              style={[
                styles.text,
                {
                  color: colors.text,
                  fontSize: font,
                  fontWeight: weight(typography.fontWeight.medium),
                },
                textOverride({ fontSize, fontWeight }),
                textStyle,
              ]}
            >
              {label}
            </Text>
          ) : null}
          {description ? (
            <Text
              style={{
                color: colors.textMuted,
                fontSize: typography.fontSize.sm,
              }}
            >
              {description}
            </Text>
          ) : null}
          {typeof error === "string" && error ? (
            <Text
              style={{ color: colors.error, fontSize: typography.fontSize.xs }}
            >
              {error}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  box: { alignItems: "center", justifyContent: "center" },
  copy: { flexShrink: 1, gap: 2 },
  text: { includeFontPadding: false },
  disabled: { opacity: 0.5 },
});
