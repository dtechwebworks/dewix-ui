import {
  createContext,
  forwardRef,
  useContext,
  type ComponentRef,
} from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { rippleFor, weight } from "../../utils/style";
import type { ComponentSize, ForwardRefComponent } from "../../utils/types";
import type { RadioGroupProps, RadioItemProps } from "./RadioGroup.types";

interface RadioContextValue {
  value: string;
  select: (value: string) => void;
  disabled: boolean;
  hasError: boolean;
  size: ComponentSize;
  color?: string;
}

const RadioContext = createContext<RadioContextValue | null>(null);

export const RadioGroup: ForwardRefComponent<
  RadioGroupProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, RadioGroupProps>(function RadioGroup(
  {
    children,
    value,
    defaultValue = "",
    onValueChange,
    orientation = "vertical",
    label,
    description,
    error,
    disabled = false,
    size = "md",
    color,
    theme: themeProp,
    style,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [current, select] = useControllableState(
    value,
    defaultValue,
    onValueChange
  );

  return (
    <ThemeScope.Provider value={scope}>
      <RadioContext.Provider
        value={{
          value: current,
          select,
          disabled,
          hasError: !!error,
          size,
          color,
        }}
      >
        <View
          ref={ref}
          accessibilityRole="radiogroup"
          accessibilityLabel={label}
          style={[{ gap: spacing.xs }, style]}
          {...rest}
        >
          {label ? (
            <Text
              style={{
                color: colors.text,
                fontSize: typography.fontSize.sm,
                fontWeight: weight(typography.fontWeight.semibold),
              }}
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
          <View
            style={
              orientation === "horizontal"
                ? [styles.horizontal, { columnGap: spacing.lg }]
                : undefined
            }
          >
            {children}
          </View>
          {typeof error === "string" && error ? (
            <Text
              style={{ color: colors.error, fontSize: typography.fontSize.xs }}
            >
              {error}
            </Text>
          ) : null}
        </View>
      </RadioContext.Provider>
    </ThemeScope.Provider>
  );
});

export const RadioItem: ForwardRefComponent<
  RadioItemProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, RadioItemProps>(
  function RadioItem(
    {
      value,
      label,
      description,
      disabled,
      onPress,
      style,
      textStyle,
      accessibilityLabel,
      ...rest
    },
    ref
  ) {
    const group = useContext(RadioContext);
    if (!group) throw new Error("RadioItem must be used inside <RadioGroup>");
    const { theme } = useScopedTheme();
    const { colors, spacing, typography } = theme;
    const selected = group.value === value;
    const isDisabled = group.disabled || !!disabled;
    const accent =
      group.color ?? (group.hasError ? colors.error : colors.primary);
    const dim = { sm: 16, md: 20, lg: 24 }[group.size];
    const font = {
      sm: typography.fontSize.sm,
      md: typography.fontSize.md,
      lg: typography.fontSize.lg,
    }[group.size];

    return (
      <Pressable
        ref={ref}
        accessibilityRole="radio"
        accessibilityLabel={accessibilityLabel ?? label ?? value}
        accessibilityHint={description}
        accessibilityState={{ checked: selected, disabled: isDisabled }}
        disabled={isDisabled}
        android_ripple={{ color: rippleFor(theme) }}
        onPress={(e) => {
          if (!selected) group.select(value);
          onPress?.(e);
        }}
        style={({ pressed }) => [
          styles.row,
          { gap: spacing.sm },
          pressed && Platform.OS === "ios" && { opacity: 0.7 },
          isDisabled && styles.disabled,
          style,
        ]}
        {...rest}
      >
        <View
          style={[
            styles.outer,
            {
              width: dim,
              height: dim,
              borderRadius: theme.radius.full,
              borderWidth: theme.borders.width.medium,
              borderColor: selected || group.hasError ? accent : colors.border,
            },
          ]}
        >
          {selected ? (
            <View
              style={{
                width: dim / 2,
                height: dim / 2,
                borderRadius: theme.radius.full,
                backgroundColor: accent,
              }}
            />
          ) : null}
        </View>
        <View style={styles.copy}>
          {label ? (
            <Text
              style={[
                {
                  color: colors.text,
                  fontSize: font,
                  includeFontPadding: false,
                },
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
        </View>
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  horizontal: { flexDirection: "row", flexWrap: "wrap" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    minWidth: 44,
  },
  outer: { alignItems: "center", justifyContent: "center" },
  copy: { flexShrink: 1, gap: 2 },
  disabled: { opacity: 0.5 },
});
