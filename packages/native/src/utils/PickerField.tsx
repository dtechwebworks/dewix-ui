import { forwardRef, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useScopedTheme } from "./hooks";
import { Chevron } from "./marks";
import { boxStyle, rippleFor, weight } from "./style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  ThemeProp,
} from "./types";

/** Props every "tap to open a picker" field shares. */
export interface FieldProps extends BoxStyleProps {
  label?: string;
  placeholder?: string;
  error?: boolean | string;
  size?: ComponentSize;
  disabled?: boolean;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
}

export const PickerField: ForwardRefComponent<
  FieldProps & { text?: string; open: boolean; onPress: () => void },
  ComponentRef<typeof Pressable>
> = forwardRef<
  ComponentRef<typeof Pressable>,
  FieldProps & { text?: string; open: boolean; onPress: () => void }
>(function PickerField(
  {
    text,
    open,
    onPress,
    label,
    placeholder = "Select…",
    error,
    size = "md",
    disabled,
    theme: themeProp,
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
    style,
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const height = { sm: 36, md: 44, lg: 52 }[size];
  return (
    <View style={[{ gap: spacing.xs, alignSelf: "stretch" }, style]}>
      {label ? (
        <Text
          style={{
            color: colors.text,
            fontSize: typography.fontSize.sm,
            fontWeight: weight(typography.fontWeight.medium),
          }}
        >
          {label}
        </Text>
      ) : null}
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        accessibilityValue={{ text: text || placeholder }}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        disabled={disabled}
        hitSlop={(44 - Math.min(44, height)) / 2}
        android_ripple={{ color: rippleFor(theme) }}
        onPress={onPress}
        style={({ pressed }) => [
          styles.field,
          {
            minHeight: height,
            gap: spacing.sm,
            paddingHorizontal: spacing.sm + spacing.xs,
            borderRadius: theme.radius.md,
            borderWidth: theme.borders.width.thin,
            borderColor: error
              ? colors.error
              : open
              ? colors.primary
              : colors.border,
            backgroundColor: colors.background,
          },
          boxStyle(theme, {
            bg,
            borderColor,
            borderWidth,
            radius,
            elevation,
            px,
            py,
          }),
          pressed && Platform.OS === "ios" && { opacity: 0.7 },
          disabled && styles.disabled,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.text,
            {
              color: text ? colors.text : colors.textMuted,
              fontSize: typography.fontSize[size],
            },
          ]}
        >
          {text || placeholder}
        </Text>
        <Chevron direction="down" color={colors.textMuted} />
      </Pressable>
      {typeof error === "string" && error ? (
        <Text style={{ color: colors.error, fontSize: typography.fontSize.xs }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: { flexDirection: "row", alignItems: "center", overflow: "hidden" },
  text: { flex: 1 },
  disabled: { opacity: 0.5 },
});
