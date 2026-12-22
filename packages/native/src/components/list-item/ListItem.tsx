import { forwardRef, type ComponentRef, type ReactNode } from "react";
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
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { Chevron } from "../../utils/marks";
import { boxStyle, rippleFor, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";
import { Badge } from "../badge/Badge";

export interface ListItemProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps,
    TextStyleProps {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  /** Any trailing node, for example a Switch. */
  right?: ReactNode;
  value?: string;
  badge?: string | number;
  chevron?: boolean;
  divider?: boolean;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const ListItem: ForwardRefComponent<
  ListItemProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, ListItemProps>(function ListItem(
  {
    title,
    subtitle,
    left,
    right,
    value,
    badge,
    chevron = false,
    divider = false,
    disabled,
    onPress,
    onLongPress,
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
  const pressable = !!onPress || !!onLongPress;

  return (
    <ThemeScope.Provider value={scope}>
      <View
        style={[
          { alignSelf: "stretch" },
          boxStyle(theme, { bg, borderColor, borderWidth, radius, elevation }),
          radius !== undefined && styles.clip,
          style,
        ]}
      >
        <Pressable
          ref={ref}
          // a plain row must not swallow the accessibility focus of a Switch on its right
          accessible={pressable}
          accessibilityRole={pressable ? "button" : undefined}
          accessibilityLabel={
            accessibilityLabel ??
            (pressable
              ? [title, subtitle, value, badge]
                  .filter((v) => v !== undefined)
                  .join(", ")
              : undefined)
          }
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled || !pressable}
          onPress={onPress}
          onLongPress={onLongPress}
          android_ripple={pressable ? { color: rippleFor(theme) } : undefined}
          style={({ pressed }) => [
            styles.row,
            {
              gap: spacing.sm + spacing.xs,
              paddingHorizontal: px ?? spacing.md,
              paddingVertical: py ?? spacing.sm,
            },
            pressed &&
              Platform.OS === "ios" && { backgroundColor: colors.surface },
            disabled && styles.disabled,
            contentStyle,
          ]}
          {...rest}
        >
          {left}
          <View style={styles.copy}>
            <Text
              style={[
                {
                  color: colors.text,
                  fontSize: typography.fontSize.md,
                  fontWeight: weight(typography.fontWeight.medium),
                },
                textOverride({ color, fontSize, fontWeight }),
                textStyle,
              ]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.sm,
                }}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
          {value ? (
            <Text
              numberOfLines={1}
              style={[
                styles.value,
                { color: colors.textMuted, fontSize: typography.fontSize.sm },
              ]}
            >
              {value}
            </Text>
          ) : null}
          {badge !== undefined ? (
            <Badge
              label={badge}
              pill
              size="sm"
              theme={scope}
              style={styles.badge}
            />
          ) : null}
          {right}
          {chevron ? <Chevron color={colors.textMuted} /> : null}
        </Pressable>
        {divider ? (
          <View
            style={{
              height: StyleSheet.hairlineWidth,
              backgroundColor: colors.border,
              marginLeft: px ?? spacing.md,
            }}
          />
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", minHeight: 52 },
  copy: { flex: 1, gap: 2 },
  value: { maxWidth: "40%" },
  badge: { alignSelf: "center" },
  disabled: { opacity: 0.5 },
});
