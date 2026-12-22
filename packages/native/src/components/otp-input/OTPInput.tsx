import { forwardRef, useState, type ComponentRef } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface OTPInputProps
  extends Omit<
      TextInputProps,
      "style" | "value" | "defaultValue" | "onChangeText"
    >,
    BoxStyleProps,
    TextStyleProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  type?: "numeric" | "alphanumeric";
  masked?: boolean;
  error?: boolean | string;
  disabled?: boolean;
  label?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * One invisible TextInput sits over the boxes. Advancing, backspacing, paste and
 * SMS autofill then all work natively, without juggling focus between N inputs.
 */
export const OTPInput: ForwardRefComponent<
  OTPInputProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, OTPInputProps>(function OTPInput(
  {
    length = 6,
    value,
    defaultValue = "",
    onValueChange,
    onComplete,
    type = "numeric",
    masked = false,
    error,
    disabled = false,
    label,
    onFocus,
    onBlur,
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
  const [code, setCode] = useControllableState(
    value,
    defaultValue,
    onValueChange
  );
  const [focused, setFocused] = useState(false);
  const active = Math.min(code.length, length - 1);

  const handleChange = (raw: string) => {
    const next = raw
      .replace(type === "numeric" ? /\D/g : /[^a-z0-9]/gi, "")
      .slice(0, length);
    if (next === code) return;
    setCode(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <View style={[{ gap: spacing.xs }, disabled && styles.disabled, style]}>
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
      <View style={[styles.row, { gap: spacing.sm }, contentStyle]}>
        {Array.from({ length }, (_, i) => {
          const char = code[i];
          return (
            <View
              key={i}
              style={[
                styles.cell,
                {
                  borderRadius: theme.radius.md,
                  borderWidth: theme.borders.width.medium,
                  borderColor: error
                    ? colors.error
                    : focused && i === active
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
              ]}
            >
              <Text
                style={[
                  {
                    color: colors.text,
                    fontSize: typography.fontSize.xl,
                    fontWeight: weight(typography.fontWeight.semibold),
                    includeFontPadding: false,
                  },
                  textOverride({ color, fontSize, fontWeight }),
                  textStyle,
                ]}
              >
                {char ? (masked ? "•" : char) : ""}
              </Text>
            </View>
          );
        })}
        <TextInput
          ref={ref}
          value={code}
          onChangeText={handleChange}
          editable={!disabled}
          keyboardType={type === "numeric" ? "number-pad" : "default"}
          autoCapitalize="characters"
          autoCorrect={false}
          textContentType="oneTimeCode"
          autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
          secureTextEntry={masked}
          caretHidden
          selectionColor="transparent"
          underlineColorAndroid="transparent"
          accessibilityLabel={
            accessibilityLabel ?? label ?? `${length}-digit code`
          }
          accessibilityHint={typeof error === "string" ? error : undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={styles.input}
          {...rest}
        />
      </View>
      {typeof error === "string" && error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: colors.error, fontSize: typography.fontSize.xs }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  cell: {
    flex: 1,
    maxWidth: 52,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  // Kept at opacity 1 (iOS ignores touches on invisible views), with invisible glyphs instead.
  input: {
    ...StyleSheet.absoluteFill,
    color: "transparent",
    backgroundColor: "transparent",
    fontSize: 1,
  },
  disabled: { opacity: 0.5 },
});
