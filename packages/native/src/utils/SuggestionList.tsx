import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useScopedTheme } from "./hooks";
import { rippleFor, shadowStyle } from "./style";

export interface Suggestion {
  label: string;
  value: string;
  description?: string;
}

/**
 * Rendered in the layout flow, not as a floating overlay: Android does not deliver
 * touches to views drawn outside their parent, and a Modal would steal the keyboard.
 */
export function SuggestionList({
  items,
  selected,
  emptyText,
  onSelect,
}: {
  items: Suggestion[];
  selected?: string;
  emptyText: string;
  onSelect: (item: Suggestion) => void;
}) {
  const { theme } = useScopedTheme();
  const { colors, spacing, typography } = theme;
  return (
    <View
      style={[
        {
          borderRadius: theme.radius.md,
          borderWidth: theme.borders.width.thin,
          borderColor: colors.border,
          backgroundColor: colors.background,
        },
        shadowStyle(theme.shadows.md, 4),
      ]}
    >
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        style={styles.list}
      >
        {items.length === 0 ? (
          <Text
            style={{
              color: colors.textMuted,
              padding: spacing.md,
              fontSize: typography.fontSize.sm,
            }}
          >
            {emptyText}
          </Text>
        ) : null}
        {items.map((item) => (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: item.value === selected }}
            android_ripple={{ color: rippleFor(theme) }}
            onPress={() => onSelect(item)}
            style={({ pressed }) => [
              styles.row,
              { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
              pressed &&
                Platform.OS === "ios" && { backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={{
                color: item.value === selected ? colors.primary : colors.text,
                fontSize: typography.fontSize.md,
              }}
            >
              {item.label}
            </Text>
            {item.description ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.xs,
                }}
              >
                {item.description}
              </Text>
            ) : null}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { maxHeight: 220 },
  row: { minHeight: 44, justifyContent: "center" },
});
