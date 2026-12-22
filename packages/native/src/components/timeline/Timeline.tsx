import {
  Children,
  createContext,
  forwardRef,
  useContext,
  type ComponentRef,
  type ReactNode,
} from "react";
import { StyleSheet, Text, View, type ViewProps } from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { weight } from "../../utils/style";
import type {
  ForwardRefComponent,
  ThemeProp,
  ToneColor,
} from "../../utils/types";

export interface TimelineProps extends ViewProps {
  children: ReactNode;
  theme?: ThemeProp;
}

export interface TimelineItemProps extends ViewProps {
  title: string;
  description?: string;
  time?: string;
  icon?: ReactNode;
  colorScheme?: ToneColor;
  /** Hollow marker for upcoming milestones. */
  pending?: boolean;
  children?: ReactNode;
}

const LastContext = createContext(false);

export const Timeline: ForwardRefComponent<
  TimelineProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, TimelineProps>(function Timeline(
  { children, theme: themeProp, style, ...rest },
  ref
) {
  const { scope } = useScopedTheme(themeProp);
  const items = Children.toArray(children);
  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        accessibilityRole="list"
        style={[{ alignSelf: "stretch" }, style]}
        {...rest}
      >
        {items.map((child, i) => (
          <LastContext.Provider key={i} value={i === items.length - 1}>
            {child}
          </LastContext.Provider>
        ))}
      </View>
    </ThemeScope.Provider>
  );
});

export const TimelineItem: ForwardRefComponent<
  TimelineItemProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, TimelineItemProps>(
  function TimelineItem(
    {
      title,
      description,
      time,
      icon,
      colorScheme = "primary",
      pending = false,
      children,
      style,
      ...rest
    },
    ref
  ) {
    const last = useContext(LastContext);
    const { theme } = useScopedTheme();
    const { colors, spacing, typography } = theme;
    const tone = pending ? colors.border : colors[colorScheme];

    return (
      <View
        ref={ref}
        style={[styles.item, { gap: spacing.sm + spacing.xs }, style]}
        {...rest}
      >
        <View style={styles.rail}>
          {icon ? (
            <View
              style={[
                styles.iconDot,
                {
                  borderRadius: theme.radius.full,
                  borderColor: tone,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              {icon}
            </View>
          ) : (
            <View style={styles.dotSlot}>
              <View
                style={[
                  styles.dot,
                  {
                    borderRadius: theme.radius.full,
                    borderColor: tone,
                    backgroundColor: pending ? colors.background : tone,
                  },
                ]}
              />
            </View>
          )}
          {last ? null : (
            <View style={[styles.line, { backgroundColor: colors.border }]} />
          )}
        </View>
        <View style={[styles.body, { paddingBottom: last ? 0 : spacing.lg }]}>
          <View accessible style={styles.copy}>
            {time ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.xs,
                }}
              >
                {time}
              </Text>
            ) : null}
            <Text
              style={{
                color: colors.text,
                fontSize: typography.fontSize.md,
                fontWeight: weight(typography.fontWeight.semibold),
              }}
            >
              {title}
            </Text>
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
          {children}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  item: { flexDirection: "row" },
  rail: { width: 32, alignItems: "center" },
  dotSlot: { height: 20, justifyContent: "center" },
  dot: { width: 12, height: 12, borderWidth: 2 },
  iconDot: {
    width: 32,
    height: 32,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  line: { flex: 1, width: 2, marginVertical: 4 },
  body: { flex: 1, gap: 8 },
  copy: { gap: 2 },
});
