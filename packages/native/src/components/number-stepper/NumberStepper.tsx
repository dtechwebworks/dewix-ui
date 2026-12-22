import { forwardRef, useEffect, useRef, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { boxStyle, rippleFor, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface NumberStepperProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  formatValue?: (value: number) => string;
  size?: ComponentSize;
  disabled?: boolean;
  theme?: ThemeProp;
}

export const NumberStepper: ForwardRefComponent<
  NumberStepperProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, NumberStepperProps>(
  function NumberStepper(
    {
      value,
      defaultValue = 0,
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      label,
      formatValue = String,
      size = "md",
      disabled = false,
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
      ...rest
    },
    ref
  ) {
    const { theme } = useScopedTheme(themeProp);
    const { colors, typography } = theme;
    const [current, setCurrent] = useControllableState(
      value,
      defaultValue,
      onValueChange
    );
    const decimals = (String(step).split(".")[1] ?? "").length;
    const latest = useRef(current);
    latest.current = current;
    const repeat = useRef<ReturnType<typeof setInterval>>(undefined);
    const stop = () => clearInterval(repeat.current);
    useEffect(() => stop, []);

    const change = (direction: 1 | -1) => {
      const next = Math.min(
        max,
        Math.max(
          min,
          Number((latest.current + direction * step).toFixed(decimals))
        )
      );
      if (next === latest.current) {
        stop();
        return;
      }
      latest.current = next;
      setCurrent(next);
    };

    const dim = { sm: 36, md: 44, lg: 52 }[size];
    const button = (direction: 1 | -1) => {
      const off =
        disabled || (direction === 1 ? current >= max : current <= min);
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${direction === 1 ? "Increase" : "Decrease"} ${
            label ?? "value"
          }`}
          accessibilityState={{ disabled: off }}
          disabled={off}
          hitSlop={(44 - Math.min(44, dim)) / 2}
          android_ripple={{ color: rippleFor(theme) }}
          onPress={() => change(direction)}
          onLongPress={() => {
            stop();
            repeat.current = setInterval(() => change(direction), 90);
          }}
          onPressOut={stop}
          style={({ pressed }) => [
            styles.button,
            { width: dim, height: dim },
            pressed && Platform.OS === "ios" && { opacity: 0.5 },
            off && styles.off,
          ]}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: typography.fontSize.xl,
              includeFontPadding: false,
            }}
          >
            {direction === 1 ? "+" : "−"}
          </Text>
        </Pressable>
      );
    };

    return (
      <View
        ref={ref}
        style={[
          { gap: theme.spacing.xs, alignSelf: "flex-start" },
          disabled && styles.off,
          style,
        ]}
        {...rest}
      >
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
        <View
          style={[
            styles.frame,
            {
              borderRadius: theme.radius.md,
              borderWidth: theme.borders.width.thin,
              borderColor: colors.border,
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
          ]}
        >
          {button(-1)}
          <Text
            accessibilityLiveRegion="polite"
            style={[
              {
                minWidth: 56,
                textAlign: "center",
                color: colors.text,
                fontSize: typography.fontSize[size],
                fontWeight: weight(typography.fontWeight.semibold),
              },
              textOverride({ color, fontSize, fontWeight }),
            ]}
          >
            {formatValue(current)}
          </Text>
          {button(1)}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  frame: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    overflow: "hidden",
  },
  button: { alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.4 },
});
