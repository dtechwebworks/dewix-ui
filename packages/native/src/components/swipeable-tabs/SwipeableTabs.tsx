import {
  forwardRef,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Pager } from "../../utils/Pager";
import { boxStyle, rippleFor, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface SwipeableTabItem {
  value: string;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
}

export interface SwipeableTabsProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  items: SwipeableTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Page height. Without it the pager fills the remaining flex space. */
  height?: number;
  indicatorColor?: string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const SwipeableTabs: ForwardRefComponent<
  SwipeableTabsProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SwipeableTabsProps>(
  function SwipeableTabs(
    {
      items,
      value,
      defaultValue,
      onValueChange,
      height,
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
      textStyle,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const { colors, typography } = theme;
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
    const tabWidth = items.length ? width / items.length : 0;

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
          <View
            accessibilityRole="tablist"
            style={[
              styles.bar,
              {
                borderBottomWidth: theme.borders.width.thin,
                borderBottomColor: colors.border,
              },
            ]}
          >
            {items.map((item, i) => (
              <Pressable
                key={item.value}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: i === index }}
                android_ripple={{ color: rippleFor(theme) }}
                onPress={() => {
                  if (i !== index) setCurrent(item.value);
                }}
                style={({ pressed }) => [
                  styles.tab,
                  pressed && Platform.OS === "ios" && { opacity: 0.6 },
                ]}
              >
                {item.icon}
                <Text
                  numberOfLines={1}
                  style={[
                    {
                      color:
                        i === index
                          ? color ?? colors.primary
                          : colors.textMuted,
                      fontSize: typography.fontSize.sm,
                      fontWeight: weight(typography.fontWeight.semibold),
                    },
                    textOverride({ fontSize, fontWeight }),
                    textStyle,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
            {width > 0 ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.indicator,
                  {
                    width: tabWidth,
                    height: theme.borders.width.medium,
                    backgroundColor: indicatorColor ?? colors.primary,
                    transform: [
                      {
                        translateX: Animated.multiply(
                          scrollX,
                          tabWidth / width
                        ),
                      },
                    ],
                  },
                ]}
              />
            ) : null}
          </View>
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
            nativeDriver
            pages={items.map((item) => item.content)}
          />
        </View>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: "row" },
  tab: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  indicator: { position: "absolute", left: 0, bottom: 0 },
});
