import { forwardRef, type ComponentRef, type ReactNode } from "react";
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
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface NumberPadProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onKeyPress?: (key: string) => void;
  maxLength?: number;
  /** Adds a "." key in the bottom left. */
  decimal?: boolean;
  /** Custom bottom-left key, e.g. a biometrics button. Ignored when `decimal`. */
  leftAction?: ReactNode;
  disabled?: boolean;
  theme?: ThemeProp;
}

export const NumberPad: ForwardRefComponent<
  NumberPadProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, NumberPadProps>(function NumberPad(
  {
    value,
    defaultValue = "",
    onValueChange,
    onKeyPress,
    maxLength,
    decimal = false,
    leftAction,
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
  const [current, setCurrent] = useControllableState(
    value,
    defaultValue,
    onValueChange
  );

  const press = (key: string) => {
    onKeyPress?.(key);
    if (key === "delete") {
      if (current) setCurrent(current.slice(0, -1));
      return;
    }
    if (maxLength !== undefined && current.length >= maxLength) return;
    if (key === ".") {
      if (!current.includes(".")) setCurrent(`${current || "0"}.`);
      return;
    }
    setCurrent(current === "0" && decimal ? key : current + key);
  };

  const keys = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    decimal ? "." : "",
    "0",
    "delete",
  ];

  return (
    <View
      ref={ref}
      style={[styles.grid, disabled && styles.disabled, style]}
      {...rest}
    >
      {keys.map((key, i) => (
        <View key={i} style={styles.cell}>
          {key === "" ? (
            leftAction
          ) : (
            <Pressable
              accessibilityRole="keyboardkey"
              accessibilityLabel={
                key === "delete"
                  ? "Delete"
                  : key === "."
                  ? "Decimal point"
                  : key
              }
              disabled={disabled}
              android_ripple={{ color: rippleFor(theme) }}
              onPress={() => press(key)}
              onLongPress={key === "delete" ? () => setCurrent("") : undefined}
              style={({ pressed }) => [
                styles.key,
                {
                  borderRadius: theme.radius.lg,
                  backgroundColor: theme.colors.surface,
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
                pressed && Platform.OS === "ios" && { opacity: 0.6 },
              ]}
            >
              <Text
                style={[
                  {
                    color: theme.colors.text,
                    fontSize: theme.typography.fontSize["2xl"],
                    fontWeight: weight(theme.typography.fontWeight.medium),
                    includeFontPadding: false,
                  },
                  textOverride({ color, fontSize, fontWeight }),
                ]}
              >
                {key === "delete" ? "⌫" : key}
              </Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", alignSelf: "stretch" },
  cell: {
    width: "33.333%",
    padding: 4,
    justifyContent: "center",
    alignItems: "stretch",
  },
  key: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  disabled: { opacity: 0.5 },
});
