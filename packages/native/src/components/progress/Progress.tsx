import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
  ToneColor,
} from "../../utils/types";

export interface ProgressProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  size?: ComponentSize | number;
  colorScheme?: ToneColor;
  /** Fill color override. */
  color?: string;
  showLabel?: boolean;
  striped?: boolean;
  rounded?: boolean;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const Progress: ForwardRefComponent<
  ProgressProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, ProgressProps>(function Progress(
  {
    value = 0,
    max = 100,
    indeterminate = false,
    size = "md",
    colorScheme = "primary",
    color,
    showLabel = false,
    striped = false,
    rounded = true,
    theme: themeProp,
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
    fontSize,
    fontWeight,
    style,
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const height =
    typeof size === "number" ? size : { sm: 4, md: 8, lg: 14 }[size];
  const fill = color ?? theme.colors[colorScheme];
  const [width, setWidth] = useState(0);
  const amount = useRef(new Animated.Value(ratio)).current;
  const loop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (indeterminate) return;
    const animation = Animated.timing(amount, {
      toValue: ratio,
      duration: 300,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [ratio, indeterminate, amount]);

  useEffect(() => {
    if (!indeterminate) return;
    loop.setValue(0);
    const animation = Animated.loop(
      Animated.timing(loop, {
        toValue: 1,
        duration: 1300,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [indeterminate, loop]);

  const borderRadius = rounded ? theme.radius.full : theme.radius.none;
  const stripes = striped ? (
    <View pointerEvents="none" style={styles.stripes}>
      {Array.from({ length: Math.ceil(width / 14) + 1 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.stripe,
            { backgroundColor: theme.colors.primaryForeground },
          ]}
        />
      ))}
    </View>
  ) : null;

  return (
    <View
      ref={ref}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={
        indeterminate
          ? { text: "Loading" }
          : { min: 0, max: 100, now: Math.round(ratio * 100) }
      }
      style={[{ gap: theme.spacing.xs, alignSelf: "stretch" }, style]}
      {...rest}
    >
      {showLabel && !indeterminate ? (
        <Text
          style={[
            {
              alignSelf: "flex-end",
              color: theme.colors.textMuted,
              fontSize: theme.typography.fontSize.xs,
              fontWeight: weight(theme.typography.fontWeight.medium),
            },
            textOverride({ fontSize, fontWeight }),
            textStyle,
          ]}
        >
          {Math.round(ratio * 100)}%
        </Text>
      ) : null}
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[
          styles.track,
          { height, borderRadius, backgroundColor: theme.colors.border },
          boxStyle(theme, {
            bg,
            borderColor,
            borderWidth,
            radius,
            elevation,
            px,
            py,
          }),
        ]}
      >
        {indeterminate ? (
          <Animated.View
            key="indeterminate"
            style={[
              styles.fill,
              {
                width: width * 0.4,
                borderRadius,
                backgroundColor: fill,
                transform: [
                  {
                    translateX: loop.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-width * 0.4, width],
                    }),
                  },
                ],
              },
            ]}
          >
            {stripes}
          </Animated.View>
        ) : (
          <Animated.View
            key="determinate"
            style={[
              styles.fill,
              {
                borderRadius,
                backgroundColor: fill,
                width: amount.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          >
            {stripes}
          </Animated.View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  track: { overflow: "hidden" },
  fill: { height: "100%", overflow: "hidden" },
  stripes: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    gap: 8,
    opacity: 0.25,
  },
  stripe: {
    width: 6,
    height: "300%",
    marginTop: -8,
    transform: [{ rotate: "30deg" }],
  },
});
