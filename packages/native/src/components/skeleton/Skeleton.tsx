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
  StyleSheet,
  View,
  type DimensionValue,
  type ViewProps,
} from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, withAlpha } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  ThemeProp,
} from "../../utils/types";

export interface SkeletonProps extends ViewProps, BoxStyleProps {
  shape?: "text" | "rect" | "circle";
  animation?: "pulse" | "shimmer" | "none";
  width?: DimensionValue;
  height?: number;
  theme?: ThemeProp;
}

export const Skeleton: ForwardRefComponent<
  SkeletonProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SkeletonProps>(function Skeleton(
  {
    shape = "rect",
    animation = "pulse",
    width,
    height,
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
  const { theme } = useScopedTheme(themeProp);
  const progress = useRef(new Animated.Value(0)).current;
  const [measured, setMeasured] = useState(0);

  useEffect(() => {
    if (animation === "none") return;
    progress.setValue(0);
    const step = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration: animation === "pulse" ? 700 : 1200,
        useNativeDriver: true,
      });
    const loop = Animated.loop(
      animation === "pulse" ? Animated.sequence([step(1), step(0)]) : step(1)
    );
    loop.start();
    return () => loop.stop();
  }, [animation, progress]);

  const h =
    height ??
    (shape === "text"
      ? theme.typography.fontSize.md
      : shape === "circle"
      ? 40
      : 80);
  const w = width ?? (shape === "circle" ? h : "100%");

  return (
    <Animated.View
      ref={ref}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
      style={[
        styles.clip,
        {
          width: w,
          height: h,
          backgroundColor: theme.colors.border,
          borderRadius:
            shape === "circle" ? theme.radius.full : theme.radius.sm,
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
        animation === "pulse" && {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0.45],
          }),
        },
        style,
      ]}
      {...rest}
    >
      {animation === "shimmer" && measured > 0 ? (
        <Animated.View
          style={{
            width: measured * 0.5,
            height: "100%",
            backgroundColor: withAlpha(theme.colors.background, 0.55),
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-measured * 0.5, measured],
                }),
              },
            ],
          }}
        />
      ) : null}
    </Animated.View>
  );
});

export interface SkeletonGroupProps extends ViewProps {
  /** Show `children` instead of placeholders once false. */
  loading?: boolean;
  count?: number;
  gap?: number;
  animation?: SkeletonProps["animation"];
  /** Custom placeholder layout. Without it, `count` text lines are drawn. */
  skeleton?: ReactNode;
  children?: ReactNode;
  theme?: ThemeProp;
}

export const SkeletonGroup: ForwardRefComponent<
  SkeletonGroupProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SkeletonGroupProps>(
  function SkeletonGroup(
    {
      loading = true,
      count = 3,
      gap,
      animation = "pulse",
      skeleton,
      children,
      theme: themeProp,
      style,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    return (
      <ThemeScope.Provider value={scope}>
        {loading ? (
          <View
            ref={ref}
            accessible
            accessibilityLabel="Loading"
            accessibilityState={{ busy: true }}
            style={[
              { gap: gap ?? theme.spacing.sm, alignSelf: "stretch" },
              style,
            ]}
            {...rest}
          >
            {skeleton ??
              Array.from({ length: count }, (_, i) => (
                <Skeleton
                  key={i}
                  shape="text"
                  animation={animation}
                  width={i === count - 1 && count > 1 ? "60%" : "100%"}
                />
              ))}
          </View>
        ) : (
          children
        )}
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({ clip: { overflow: "hidden" } });
