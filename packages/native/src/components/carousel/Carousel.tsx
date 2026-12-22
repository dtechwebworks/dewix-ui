import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Pager } from "../../utils/Pager";
import { boxStyle } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  ScrollHandle,
  ThemeProp,
} from "../../utils/types";

export interface CarouselProps extends ViewProps, BoxStyleProps {
  /** One node per slide. */
  items: ReactNode[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Slide height. */
  height?: number;
  showButtons?: boolean;
  showDots?: boolean;
  /** Providing this adds a thumbnail strip. */
  renderThumbnail?: (index: number, active: boolean) => ReactNode;
  thumbnailSize?: number;
  theme?: ThemeProp;
}

export const Carousel: ForwardRefComponent<
  CarouselProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, CarouselProps>(function Carousel(
  {
    items,
    index,
    defaultIndex = 0,
    onIndexChange,
    height = 200,
    showButtons = true,
    showDots = true,
    renderThumbnail,
    thumbnailSize = 56,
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
  const { colors, spacing } = theme;
  const [value, setValue] = useControllableState(
    index,
    defaultIndex,
    onIndexChange
  );
  const last = Math.max(0, items.length - 1);
  const current = Math.min(last, Math.max(0, value));
  const scrollX = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const strip = useRef<ScrollHandle | null>(null);

  // keep the active thumbnail in view
  useEffect(() => {
    const step = thumbnailSize + spacing.sm;
    strip.current?.scrollTo({
      x: Math.max(0, current * step - width / 2 + thumbnailSize / 2),
      animated: true,
    });
  }, [current, width, thumbnailSize, spacing.sm]);

  const arrow = (side: "previous" | "next") => {
    const target = current + (side === "next" ? 1 : -1);
    const off = target < 0 || target > last;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${side} slide`}
        accessibilityState={{ disabled: off }}
        disabled={off}
        onPress={() => setValue(target)}
        style={({ pressed }) => [
          styles.arrow,
          {
            borderRadius: theme.radius.full,
            borderWidth: theme.borders.width.thin,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            opacity: off ? 0.35 : pressed ? 0.6 : 1,
          },
        ]}
      >
        <Text
          style={{ color: colors.text, fontSize: theme.typography.fontSize.xl }}
        >
          {side === "next" ? "›" : "‹"}
        </Text>
      </Pressable>
    );
  };

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          { alignSelf: "stretch", gap: spacing.sm },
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
        <Pager
          index={current}
          onIndexChange={setValue}
          scrollX={scrollX}
          width={width}
          onWidthChange={setWidth}
          height={height}
          nativeDriver
          pages={items}
        />
        {showButtons || showDots ? (
          <View style={styles.controls}>
            {showButtons ? arrow("previous") : <View />}
            <View style={styles.dots}>
              {showDots
                ? items.map((_, i) => (
                    <Pressable
                      key={i}
                      accessibilityRole="button"
                      accessibilityLabel={`Slide ${i + 1} of ${items.length}`}
                      accessibilityState={{ selected: i === current }}
                      hitSlop={8}
                      onPress={() => setValue(i)}
                      style={[
                        styles.dot,
                        {
                          width: i === current ? 20 : 8,
                          backgroundColor:
                            i === current ? colors.primary : colors.border,
                        },
                      ]}
                    />
                  ))
                : null}
            </View>
            {showButtons ? arrow("next") : <View />}
          </View>
        ) : null}
        {renderThumbnail ? (
          <ScrollView
            ref={(node) => {
              strip.current = node;
            }}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm }}
          >
            {items.map((_, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`Show slide ${i + 1}`}
                accessibilityState={{ selected: i === current }}
                onPress={() => setValue(i)}
                style={{
                  width: thumbnailSize,
                  height: thumbnailSize,
                  overflow: "hidden",
                  borderRadius: theme.radius.md,
                  borderWidth: theme.borders.width.medium,
                  borderColor: i === current ? colors.primary : "transparent",
                  opacity: i === current ? 1 : 0.6,
                }}
              >
                {renderThumbnail(i, i === current)}
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dots: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  dot: { height: 8, borderRadius: 4 },
});
