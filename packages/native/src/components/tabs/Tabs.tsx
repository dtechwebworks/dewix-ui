import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import {
  boxStyle,
  rippleFor,
  shadowStyle,
  textOverride,
  weight,
} from "../../utils/style";
import type { ForwardRefComponent, ScrollHandle } from "../../utils/types";
import { Badge } from "../badge/Badge";
import type { TabsProps } from "./Tabs.types";

export const Tabs: ForwardRefComponent<
  TabsProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, TabsProps>(function Tabs(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    variant = "underline",
    scrollable = false,
    fullWidth,
    indicatorColor,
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
  const [current, setCurrent] = useControllableState(
    value,
    defaultValue ?? items[0]?.value ?? "",
    onValueChange
  );
  const [layouts, setLayouts] = useState<
    Record<string, { x: number; width: number }>
  >({});
  const left = useRef(new Animated.Value(0)).current;
  const width = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  const scroller = useRef<ScrollHandle>(null);
  const target = layouts[current];
  const equal = !scrollable && (fullWidth ?? variant === "segmented");

  useEffect(() => {
    if (!target) return;
    if (!placed.current) {
      placed.current = true;
      left.setValue(target.x);
      width.setValue(target.width);
      return;
    }
    const spring = (v: Animated.Value, toValue: number) =>
      Animated.spring(v, {
        toValue,
        bounciness: 2,
        speed: 16,
        useNativeDriver: false,
      });
    Animated.parallel([
      spring(left, target.x),
      spring(width, target.width),
    ]).start();
    scroller.current?.scrollTo({
      x: Math.max(0, target.x - 64),
      animated: true,
    });
  }, [target?.x, target?.width, left, width]);

  const indicator = {
    underline: {
      bottom: 0,
      height: theme.borders.width.medium,
      backgroundColor: indicatorColor ?? colors.primary,
    },
    pills: {
      top: 0,
      bottom: 0,
      borderRadius: theme.radius.full,
      backgroundColor: indicatorColor ?? colors.primary,
    },
    segmented: [
      {
        top: 0,
        bottom: 0,
        borderRadius: theme.radius.md,
        backgroundColor:
          indicatorColor ??
          (theme.mode === "dark" ? colors.border : colors.background),
      },
      shadowStyle(theme.shadows.sm, 2),
    ],
  }[variant];

  const activeColor =
    color ??
    (variant === "pills"
      ? colors.primaryForeground
      : variant === "underline"
      ? colors.primary
      : colors.text);

  const row = (
    <View
      accessibilityRole="tablist"
      style={[
        styles.row,
        equal && styles.stretch,
        variant === "pills" && { gap: spacing.xs },
      ]}
    >
      {target ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, indicator, { left, width }]}
        />
      ) : null}
      {items.map((item) => {
        const active = item.value === current;
        const tint = active ? activeColor : colors.textMuted;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="tab"
            accessibilityLabel={
              item.badge !== undefined
                ? `${item.label}, ${item.badge}`
                : item.label
            }
            accessibilityState={{ selected: active, disabled: !!item.disabled }}
            disabled={item.disabled}
            android_ripple={{ color: rippleFor(theme) }}
            onLayout={(e) => {
              const { x, width: w } = e.nativeEvent.layout;
              setLayouts((all) =>
                all[item.value]?.x === x && all[item.value]?.width === w
                  ? all
                  : { ...all, [item.value]: { x, width: w } }
              );
            }}
            onPress={() => {
              if (!active) setCurrent(item.value);
            }}
            style={({ pressed }) => [
              styles.tab,
              { paddingHorizontal: spacing.md, gap: spacing.xs },
              equal && styles.equal,
              pressed && Platform.OS === "ios" && { opacity: 0.7 },
              item.disabled && styles.disabled,
            ]}
          >
            {item.icon}
            <Text
              numberOfLines={1}
              style={[
                {
                  color: tint,
                  fontSize: typography.fontSize.sm,
                  fontWeight: weight(typography.fontWeight.semibold),
                  includeFontPadding: false,
                },
                textOverride({ fontSize, fontWeight }),
                textStyle,
              ]}
            >
              {item.label}
            </Text>
            {item.badge !== undefined ? (
              <Badge
                label={item.badge}
                size="sm"
                pill
                variant={active && variant === "pills" ? "solid" : "subtle"}
                theme={scope}
                style={styles.badge}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );

  const barStyle = [
    variant === "underline" && {
      borderBottomWidth: theme.borders.width.thin,
      borderBottomColor: colors.border,
    },
    variant === "segmented" && {
      backgroundColor: colors.surface,
      borderRadius: theme.radius.lg,
      padding: spacing.xs,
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
  ];
  const content = items.find((i) => i.value === current)?.content;

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[{ alignSelf: "stretch", gap: spacing.md }, style]}
        {...rest}
      >
        <View style={barStyle}>
          {scrollable ? (
            <ScrollView
              ref={(node) => {
                scroller.current = node;
              }}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {row}
            </ScrollView>
          ) : (
            row
          )}
        </View>
        {content ? <View style={contentStyle}>{content}</View> : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  stretch: { alignSelf: "stretch" },
  indicator: { position: "absolute" },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
  },
  equal: { flex: 1, paddingHorizontal: 4 },
  badge: { alignSelf: "center" },
  disabled: { opacity: 0.4 },
});
