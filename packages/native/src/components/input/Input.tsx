import { forwardRef, useRef, useState, type ComponentRef } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  useControllableState,
  useMergedRefs,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type { ForwardRefComponent, InputHandle } from "../../utils/types";
import type { InputProps } from "./Input.types";

export const Input: ForwardRefComponent<
  InputProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input(
  {
    label,
    helperText,
    errorText,
    leftIcon,
    rightIcon,
    clearable = false,
    onClear,
    size = "md",
    variant = "outline",
    disabled = false,
    readOnly = false,
    editable = true,
    multiline = false,
    secureTextEntry = false,
    value,
    defaultValue = "",
    onChangeText,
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
    placeholderTextColor,
    accessibilityLabel,
    accessibilityState,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography, borders, radius: themeRadius } = theme;
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [text, setText] = useControllableState(
    value,
    defaultValue,
    onChangeText
  );
  const inputRef = useRef<InputHandle>(null);
  const setRefs = useMergedRefs(inputRef, ref);

  const canEdit = editable && !disabled && !readOnly;
  const size_ = {
    sm: {
      minHeight: 36,
      fontSize: typography.fontSize.sm,
      padding: spacing.sm,
    },
    md: {
      minHeight: 44,
      fontSize: typography.fontSize.md,
      padding: spacing.sm + spacing.xs,
    },
    lg: {
      minHeight: 52,
      fontSize: typography.fontSize.lg,
      padding: spacing.md,
    },
  }[size];
  const stateColor = errorText
    ? colors.error
    : focused
    ? colors.primary
    : colors.border;

  const variantStyle = {
    outline: {
      borderWidth: borders.width.thin,
      borderColor: stateColor,
      borderRadius: themeRadius.md,
      backgroundColor: colors.background,
    },
    filled: {
      borderWidth: borders.width.thin,
      borderColor: focused || errorText ? stateColor : "transparent",
      borderRadius: themeRadius.md,
      backgroundColor: colors.surface,
    },
    underline: {
      borderBottomWidth: focused ? borders.width.medium : borders.width.thin,
      borderBottomColor: stateColor,
    },
  }[variant];

  const action = (title: string, a11y: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      hitSlop={12}
      onPress={onPress}
    >
      <Text
        style={{
          color: colors.textMuted,
          fontSize: typography.fontSize.sm,
          fontWeight: weight(typography.fontWeight.medium),
        }}
      >
        {title}
      </Text>
    </Pressable>
  );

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
      <View
        style={[
          styles.field,
          {
            minHeight: size_.minHeight,
            gap: spacing.sm,
            paddingHorizontal: variant === "underline" ? 0 : size_.padding,
            alignItems: multiline ? "flex-start" : "center",
          },
          variantStyle,
          boxStyle(theme, {
            bg,
            borderColor,
            borderWidth,
            radius,
            elevation,
            px,
            py,
          }),
          contentStyle,
        ]}
      >
        {leftIcon}
        <TextInput
          ref={setRefs}
          value={text}
          onChangeText={setText}
          editable={canEdit}
          readOnly={!canEdit}
          multiline={multiline}
          secureTextEntry={secureTextEntry && hidden}
          placeholderTextColor={placeholderTextColor ?? colors.textMuted}
          selectionColor={colors.primary}
          underlineColorAndroid="transparent"
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={errorText ?? helperText}
          accessibilityState={{ ...accessibilityState, disabled }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            { color: colors.text, fontSize: size_.fontSize },
            multiline && {
              paddingVertical: spacing.sm,
              textAlignVertical: "top" as const,
            },
            textOverride({ color, fontSize, fontWeight }),
            textStyle,
          ]}
          {...rest}
        />
        {clearable && canEdit && text.length > 0
          ? action("✕", "Clear text", () => {
              setText("");
              onClear?.();
              inputRef.current?.focus();
            })
          : null}
        {secureTextEntry
          ? action(
              hidden ? "Show" : "Hide",
              hidden ? "Show password" : "Hide password",
              () => setHidden((h) => !h)
            )
          : null}
        {rightIcon}
      </View>
      {errorText || helperText ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: errorText ? colors.error : colors.textMuted,
            fontSize: typography.fontSize.xs,
          }}
        >
          {errorText ?? helperText}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: { flexDirection: "row" },
  input: {
    flex: 1,
    alignSelf: "stretch",
    padding: 0,
    includeFontPadding: false,
    ...Platform.select({
      android: { textAlignVertical: "center" as const },
      default: {},
    }),
  },
  disabled: { opacity: 0.5 },
});
