import { forwardRef, useState, type ComponentRef } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { CheckMark, Chevron } from "../../utils/marks";
import { boxStyle, rippleFor, textOverride, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Button } from "../button/Button";
import { Input } from "../input/Input";
import type { SelectProps } from "./Select.types";

const toList = (v: string | string[] | undefined) =>
  v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : [];

export const Select: ForwardRefComponent<
  SelectProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, SelectProps>(function Select(
  {
    options,
    multiple,
    value,
    defaultValue,
    onValueChange,
    placeholder = "Select…",
    label,
    error,
    size = "md",
    searchable = false,
    searchPlaceholder = "Search",
    emptyText = "No matches",
    renderOption,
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
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useControllableState<string[]>(
    toList(value),
    toList(defaultValue) ?? [],
    (next) => {
      const emit = onValueChange as
        | ((v: string | string[]) => void)
        | undefined;
      emit?.(multiple ? next : next[0] ?? "");
    }
  );

  const summary = options
    .filter((o) => selected.includes(o.value))
    .map((o) => o.label)
    .join(", ");
  const filtered = searchable
    ? options.filter((o) =>
        o.label.toLowerCase().includes(query.trim().toLowerCase())
      )
    : options;
  const height = { sm: 36, md: 44, lg: 52 }[size];
  const font = {
    sm: typography.fontSize.sm,
    md: typography.fontSize.md,
    lg: typography.fontSize.lg,
  }[size];

  const close = () => {
    setOpen(false);
    setQuery("");
  };
  const choose = (v: string) => {
    if (multiple) {
      setSelected(
        selected.includes(v)
          ? selected.filter((s) => s !== v)
          : [...selected, v]
      );
    } else {
      setSelected([v]);
      close();
    }
  };

  return (
    <ThemeScope.Provider value={scope}>
      <View style={[{ gap: spacing.xs }, style]}>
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
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          accessibilityValue={{ text: summary || placeholder }}
          accessibilityState={{ disabled: !!disabled, expanded: open }}
          disabled={disabled}
          hitSlop={(44 - Math.min(44, height)) / 2}
          android_ripple={{ color: rippleFor(theme) }}
          onPress={(e) => {
            setOpen(true);
            onPress?.(e);
          }}
          style={({ pressed }) => [
            styles.trigger,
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
            contentStyle,
          ]}
          {...rest}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.value,
              {
                color: summary ? colors.text : colors.textMuted,
                fontSize: font,
              },
              textOverride({ color, fontSize, fontWeight }),
              textStyle,
            ]}
          >
            {summary || placeholder}
          </Text>
          <Chevron direction="down" color={colors.textMuted} />
        </Pressable>
        {typeof error === "string" && error ? (
          <Text
            style={{ color: colors.error, fontSize: typography.fontSize.xs }}
          >
            {error}
          </Text>
        ) : null}

        <BottomSheet
          visible={open}
          onClose={close}
          title={label ?? placeholder}
          theme={scope}
          scrollable={false}
          height={searchable ? "70%" : undefined}
          header={
            searchable ? (
              <Input
                value={query}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                accessibilityLabel={searchPlaceholder}
                clearable
                autoCorrect={false}
              />
            ) : undefined
          }
          footer={
            multiple ? (
              <Button
                title={`Done (${selected.length})`}
                theme={scope}
                onPress={close}
              />
            ) : undefined
          }
        >
          <FlatList
            data={filtered}
            extraData={selected}
            keyExtractor={(o) => o.value}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            ListEmptyComponent={
              <Text
                style={{
                  color: colors.textMuted,
                  textAlign: "center",
                  padding: spacing.lg,
                }}
              >
                {emptyText}
              </Text>
            }
            renderItem={({ item }) => {
              const isSelected = selected.includes(item.value);
              return (
                <Pressable
                  accessibilityRole={multiple ? "checkbox" : "radio"}
                  accessibilityLabel={item.label}
                  accessibilityState={{
                    checked: isSelected,
                    disabled: !!item.disabled,
                  }}
                  disabled={item.disabled}
                  android_ripple={{ color: rippleFor(theme) }}
                  onPress={() => choose(item.value)}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm,
                      gap: spacing.sm,
                    },
                    pressed &&
                      Platform.OS === "ios" && {
                        backgroundColor: colors.surface,
                      },
                    item.disabled && styles.disabled,
                  ]}
                >
                  <View style={styles.value}>
                    {renderOption ? (
                      renderOption(item, { selected: isSelected })
                    ) : (
                      <>
                        <Text
                          style={{
                            color: isSelected ? colors.primary : colors.text,
                            fontSize: typography.fontSize.md,
                          }}
                        >
                          {item.label}
                        </Text>
                        {item.description ? (
                          <Text
                            style={{
                              color: colors.textMuted,
                              fontSize: typography.fontSize.sm,
                            }}
                          >
                            {item.description}
                          </Text>
                        ) : null}
                      </>
                    )}
                  </View>
                  <View style={styles.mark}>
                    {isSelected ? (
                      <CheckMark size={20} color={colors.primary} />
                    ) : null}
                  </View>
                </Pressable>
              );
            }}
          />
        </BottomSheet>
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  value: { flex: 1 },
  list: { flexGrow: 0, flexShrink: 1 },
  option: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  mark: { width: 20, alignItems: "center" },
  disabled: { opacity: 0.5 },
});
