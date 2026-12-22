import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import {
  useControllableState,
  useMergedRefs,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
  InputHandle,
} from "../../utils/types";

export interface SearchBarProps
  extends Omit<TextInputProps, "style">,
    BoxStyleProps,
    TextStyleProps {
  /** Called after typing pauses for `debounceMs`. */
  onDebouncedChange?: (text: string) => void;
  debounceMs?: number;
  loading?: boolean;
  showCancel?: boolean;
  cancelText?: string;
  onCancel?: () => void;
  onClear?: () => void;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const SearchBar: ForwardRefComponent<
  SearchBarProps,
  ComponentRef<typeof TextInput>
> = forwardRef<ComponentRef<typeof TextInput>, SearchBarProps>(
  function SearchBar(
    {
      value,
      defaultValue = "",
      onChangeText,
      onDebouncedChange,
      debounceMs = 300,
      loading = false,
      showCancel = false,
      cancelText = "Cancel",
      onCancel,
      onClear,
      placeholder = "Search",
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
    const [text, setText] = useControllableState(
      value,
      defaultValue,
      onChangeText
    );
    const [focused, setFocused] = useState(false);
    const inputRef = useRef<InputHandle>(null);
    const setRefs = useMergedRefs(inputRef, ref);
    const debounced = useRef(onDebouncedChange);
    debounced.current = onDebouncedChange;
    const reported = useRef(text);

    useEffect(() => {
      if (reported.current === text) return;
      const timer = setTimeout(() => {
        reported.current = text;
        debounced.current?.(text);
      }, debounceMs);
      return () => clearTimeout(timer);
    }, [text, debounceMs]);

    const cancel = () => {
      setText("");
      inputRef.current?.blur();
      Keyboard.dismiss();
      onCancel?.();
    };

    return (
      <View style={[styles.root, { gap: spacing.sm }, style]}>
        <View
          style={[
            styles.field,
            {
              gap: spacing.sm,
              paddingHorizontal: spacing.sm + spacing.xs,
              borderRadius: theme.radius.lg,
              backgroundColor: colors.surface,
              borderWidth: theme.borders.width.thin,
              borderColor: focused ? colors.primary : colors.border,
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
            contentStyle,
          ]}
        >
          <View style={styles.glass}>
            <View style={[styles.lens, { borderColor: colors.textMuted }]} />
            <View
              style={[styles.handle, { backgroundColor: colors.textMuted }]}
            />
          </View>
          <TextInput
            ref={setRefs}
            value={text}
            onChangeText={setText}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.primary}
            underlineColorAndroid="transparent"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityRole="search"
            accessibilityLabel={accessibilityLabel ?? placeholder}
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
              { color: colors.text, fontSize: typography.fontSize.md },
              textOverride({ color, fontSize, fontWeight }),
              textStyle,
            ]}
            {...rest}
          />
          {loading ? (
            <ActivityIndicator size="small" color={colors.textMuted} />
          ) : null}
          {text.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={14}
              onPress={() => {
                setText("");
                onClear?.();
                inputRef.current?.focus();
              }}
            >
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.md,
                }}
              >
                ✕
              </Text>
            </Pressable>
          ) : null}
        </View>
        {showCancel && (focused || text.length > 0) ? (
          <Pressable
            accessibilityRole="button"
            onPress={cancel}
            style={styles.cancel}
          >
            <Text
              style={{
                color: colors.primary,
                fontSize: typography.fontSize.md,
                fontWeight: weight(typography.fontWeight.medium),
              }}
            >
              {cancelText}
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  field: { flex: 1, flexDirection: "row", alignItems: "center", minHeight: 44 },
  glass: { width: 16, height: 16 },
  lens: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  handle: {
    position: "absolute",
    width: 7,
    height: 2,
    right: -1,
    bottom: 2,
    transform: [{ rotate: "45deg" }],
  },
  input: {
    flex: 1,
    alignSelf: "stretch",
    padding: 0,
    includeFontPadding: false,
  },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: "center" },
});
