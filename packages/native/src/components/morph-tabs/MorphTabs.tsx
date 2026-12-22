import {
  forwardRef,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Pager } from "../../utils/Pager";
import { boxStyle, textOverride, weight, withAlpha } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface MorphTabItem {
  value: string;
  label: string;
  /** Called with the tint for the current state. */
  icon: ReactElement | ((color: string) => ReactNode);
  content: ReactNode;
}

export interface MorphTabsProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  items: MorphTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  height?: number;
  barPosition?: "top" | "bottom";
  theme?: ThemeProp;
}

const COLLAPSED = 48;

export const MorphTabs: ForwardRefComponent<
  MorphTabsProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, MorphTabsProps>(function MorphTabs(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    height,
    barPosition = "top",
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
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [current, setCurrent] = useControllableState(
    value,
    defaultValue ?? items[0]?.value ?? "",
    onValueChange
  );
  const index = Math.max(
    0,
    items.findIndex((i) => i.value === current)
  );
  const scrollX = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const [labels, setLabels] = useState<Record<string, number>>({});
  const tint = color ?? colors.primary;
  const textStyle = [
    {
      fontSize: typography.fontSize.sm,
      fontWeight: weight(typography.fontWeight.semibold),
      includeFontPadding: false,
    },
    textOverride({ fontSize, fontWeight }),
  ];

  const bar = (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { gap: spacing.sm, paddingVertical: spacing.sm }]}
    >
      {items.map((item, i) => {
        const labelWidth = labels[item.value] ?? 0;
        // 1 when this page is centred, 0 one page away, following the finger in between
        const page = width || 1; // Pager syncs scrollX once it knows the width
        const focus = scrollX.interpolate({
          inputRange: [(i - 1) * page, i * page, (i + 1) * page],
          outputRange: [0, 1, 0],
          extrapolate: "clamp",
        });
        return (
          <Pressable
            key={item.value}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: i === index }}
            onPress={() => {
              if (i !== index) setCurrent(item.value);
            }}
          >
            <Animated.View
              style={[
                styles.tab,
                {
                  borderRadius: theme.radius.full,
                  width: focus.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      COLLAPSED,
                      COLLAPSED + labelWidth + spacing.sm,
                    ],
                  }),
                },
              ]}
            >
              <Animated.View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: withAlpha(tint, 0.14), opacity: focus },
                ]}
              />
              <View style={styles.icon}>
                {typeof item.icon === "function"
                  ? item.icon(i === index ? tint : colors.textMuted)
                  : item.icon}
              </View>
              <Animated.View
                style={[
                  styles.labelClip,
                  {
                    opacity: focus,
                    width: focus.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, labelWidth],
                    }),
                  },
                ]}
              >
                <Animated.Text
                  numberOfLines={1}
                  style={[textStyle, { color: tint, width: labelWidth }]}
                >
                  {item.label}
                </Animated.Text>
              </Animated.View>
            </Animated.View>
          </Pressable>
        );
      })}
      {/* off-screen copies measure each label's natural width */}
      <View
        style={styles.measure}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {items.map((item) => (
          <Animated.Text
            key={item.value}
            style={textStyle}
            onLayout={(e) => {
              const w = Math.ceil(e.nativeEvent.layout.width) + 1;
              setLabels((all) =>
                all[item.value] === w ? all : { ...all, [item.value]: w }
              );
            }}
          >
            {item.label}
          </Animated.Text>
        ))}
      </View>
    </View>
  );

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          { alignSelf: "stretch" },
          height === undefined && styles.fill,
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
        {barPosition === "top" ? bar : null}
        <Pager
          index={index}
          onIndexChange={(i) => {
            const item = items[i];
            if (item) setCurrent(item.value);
          }}
          scrollX={scrollX}
          width={width}
          onWidthChange={setWidth}
          height={height}
          // tab widths animate, which the native driver cannot do
          nativeDriver={false}
          pages={items.map((item) => item.content)}
        />
        {barPosition === "bottom" ? bar : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: "row", justifyContent: "center" },
  tab: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  icon: { width: COLLAPSED, alignItems: "center" },
  labelClip: { overflow: "hidden" },
  measure: {
    position: "absolute",
    opacity: 0,
    left: 0,
    top: 0,
    width: 1000,
    alignItems: "flex-start",
  },
});
