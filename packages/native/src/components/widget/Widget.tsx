import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, shadowStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";
import { Skeleton } from "../skeleton/Skeleton";

export interface WidgetProps extends ViewProps, BoxStyleProps, TextStyleProps {
  title?: string;
  subtitle?: string;
  /** Trailing header node, e.g. a button or badge. */
  action?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  children?: ReactNode;
  theme?: ThemeProp;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Widget: ForwardRefComponent<
  WidgetProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, WidgetProps>(function Widget(
  {
    title,
    subtitle,
    action,
    header,
    footer,
    loading = false,
    children,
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
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          {
            alignSelf: "stretch",
            padding: spacing.sm,
            gap: spacing.sm,
            borderRadius: theme.radius.xl,
            backgroundColor: colors.surface,
            borderWidth: theme.borders.width.thin,
            borderColor: colors.border,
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
          style,
        ]}
        {...rest}
      >
        {header ??
          (title || action ? (
            <View
              style={[
                styles.header,
                {
                  paddingHorizontal: spacing.sm,
                  paddingTop: spacing.xs,
                  gap: spacing.sm,
                },
              ]}
            >
              <View style={styles.titles}>
                {title ? (
                  <Text
                    accessibilityRole="header"
                    style={[
                      {
                        color: colors.text,
                        fontSize: typography.fontSize.md,
                        fontWeight: weight(typography.fontWeight.semibold),
                      },
                      textOverride({ color, fontSize, fontWeight }),
                      textStyle,
                    ]}
                  >
                    {title}
                  </Text>
                ) : null}
                {subtitle ? (
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: typography.fontSize.xs,
                    }}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>
              {action}
            </View>
          ) : null)}
        <View
          style={[
            {
              padding: spacing.md,
              gap: spacing.sm,
              borderRadius: theme.radius.lg,
              backgroundColor: colors.background,
            },
            shadowStyle(theme.shadows.sm, 2),
            contentStyle,
          ]}
        >
          {loading ? <Skeleton height={96} /> : children}
        </View>
        {footer ? (
          <View
            style={{ paddingHorizontal: spacing.sm, paddingBottom: spacing.xs }}
          >
            {footer}
          </View>
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center" },
  titles: { flex: 1, gap: 2 },
});
