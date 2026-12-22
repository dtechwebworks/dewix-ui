import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  type ComponentRef,
} from "react";
import {
  Animated,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type { ForwardRefComponent, ScrollHandle } from "../../utils/types";
import type {
  WheelPickerGroupProps,
  WheelPickerProps,
} from "./WheelPicker.types";

const GroupContext = createContext<{
  itemHeight: number;
  visibleCount: number;
} | null>(null);

export const WheelPicker: ForwardRefComponent<
  WheelPickerProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, WheelPickerProps>(
  function WheelPicker(
    {
      options,
      value,
      defaultValue,
      onValueChange,
      itemHeight,
      visibleCount,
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
      accessibilityLabel,
      ...rest
    },
    ref
  ) {
    const group = useContext(GroupContext);
    const { theme } = useScopedTheme(themeProp);
    const rowH = itemHeight ?? group?.itemHeight ?? 44;
    const rows = visibleCount ?? group?.visibleCount ?? 5;
    const pad = rowH * Math.floor(rows / 2);
    const [current, setCurrent] = useControllableState(
      value,
      defaultValue ?? options[0]?.value ?? "",
      onValueChange
    );
    const index = Math.max(
      0,
      options.findIndex((o) => o.value === current)
    );

    const scroller = useRef<ScrollHandle | null>(null);
    const scrollY = useRef(new Animated.Value(index * rowH)).current;
    const settled = useRef(index);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const scrollTo = (i: number, animated: boolean) =>
      scroller.current?.scrollTo({ y: i * rowH, animated });

    // follow outside changes (controlled value, or a shorter option list such as days in a month)
    useEffect(() => {
      if (settled.current === index) return;
      settled.current = index;
      scrollTo(index, true);
    }, [index, rowH]);

    useEffect(() => () => clearTimeout(timer.current), []);

    const commit = (y: number) => {
      const next = Math.min(
        options.length - 1,
        Math.max(0, Math.round(y / rowH))
      );
      const option = options[next];
      if (!option) return;
      settled.current = next;
      if (option.value !== current) setCurrent(option.value);
    };

    // Android does not always send momentum events after a slow drag, so settle on a short delay.
    const onDragEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      timer.current = setTimeout(() => {
        scrollTo(Math.round(y / rowH), true);
        commit(y);
      }, 120);
    };

    const step = (direction: 1 | -1) => {
      const next = Math.min(options.length - 1, Math.max(0, index + direction));
      scrollTo(next, true);
      commit(next * rowH);
    };

    return (
      <View
        ref={ref}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: options[index]?.label ?? "" }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          step(e.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={[
          { height: rowH * rows },
          group ? styles.column : styles.alone,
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
        {group ? null : <Band height={rowH} top={pad} />}
        <Animated.ScrollView
          ref={(node) => {
            scroller.current = node;
          }}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={rowH}
          decelerationRate="fast"
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingVertical: pad }}
          onLayout={() => scrollTo(settled.current, false)}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          onScrollBeginDrag={() => clearTimeout(timer.current)}
          onScrollEndDrag={onDragEnd}
          onMomentumScrollBegin={() => clearTimeout(timer.current)}
          onMomentumScrollEnd={(e) => commit(e.nativeEvent.contentOffset.y)}
        >
          {options.map((option, i) => {
            const input = [-2, -1, 0, 1, 2].map((d) => (i + d) * rowH);
            return (
              <Animated.View
                key={option.value}
                style={[
                  styles.row,
                  {
                    height: rowH,
                    opacity: scrollY.interpolate({
                      inputRange: input,
                      outputRange: [0.25, 0.5, 1, 0.5, 0.25],
                      extrapolate: "clamp",
                    }),
                    transform: [
                      {
                        scale: scrollY.interpolate({
                          inputRange: input,
                          outputRange: [0.8, 0.9, 1, 0.9, 0.8],
                          extrapolate: "clamp",
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Animated.Text
                  numberOfLines={1}
                  style={[
                    {
                      color: theme.colors.text,
                      fontSize: theme.typography.fontSize.xl,
                      fontWeight: weight(theme.typography.fontWeight.medium),
                      includeFontPadding: false,
                    },
                    textOverride({ color, fontSize, fontWeight }),
                    textStyle,
                  ]}
                >
                  {option.label}
                </Animated.Text>
              </Animated.View>
            );
          })}
        </Animated.ScrollView>
      </View>
    );
  }
);

function Band({ height, top }: { height: number; top: number }) {
  const { theme } = useScopedTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        styles.band,
        {
          height,
          top,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surface,
        },
      ]}
    />
  );
}

/** Lines several wheels up under one highlight band. */
export const WheelPickerGroup: ForwardRefComponent<
  WheelPickerGroupProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, WheelPickerGroupProps>(
  function WheelPickerGroup(
    {
      children,
      itemHeight = 44,
      visibleCount = 5,
      theme: themeProp,
      bg,
      borderColor,
      borderWidth,
      radius,
      elevation,
      px,
      py,
      style,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    return (
      <ThemeScope.Provider value={scope}>
        <GroupContext.Provider value={{ itemHeight, visibleCount }}>
          <View
            ref={ref}
            style={[
              styles.group,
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
            <Band
              height={itemHeight}
              top={itemHeight * Math.floor(visibleCount / 2)}
            />
            {children}
          </View>
        </GroupContext.Provider>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  group: { flexDirection: "row", alignSelf: "stretch" },
  column: { flex: 1 },
  alone: { alignSelf: "stretch" },
  band: { position: "absolute", left: 0, right: 0 },
  row: { alignItems: "center", justifyContent: "center" },
});
