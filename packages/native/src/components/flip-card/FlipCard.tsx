import {
  forwardRef,
  useEffect,
  useRef,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { boxStyle } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  ThemeProp,
} from "../../utils/types";

export interface FlipCardProps extends ViewProps, BoxStyleProps {
  front: ReactNode;
  back: ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  /** `horizontal` turns around the vertical axis. */
  direction?: "horizontal" | "vertical";
  height?: number;
  disabled?: boolean;
  faceStyle?: StyleProp<ViewStyle>;
  theme?: ThemeProp;
}

export const FlipCard: ForwardRefComponent<
  FlipCardProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, FlipCardProps>(function FlipCard(
  {
    front,
    back,
    flipped,
    defaultFlipped = false,
    onFlipChange,
    direction = "horizontal",
    height = 200,
    disabled = false,
    faceStyle,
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
  const [isBack, setIsBack] = useControllableState(
    flipped,
    defaultFlipped,
    onFlipChange
  );
  const progress = useRef(new Animated.Value(isBack ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: isBack ? 1 : 0,
      speed: 12,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [isBack, progress]);

  const face = (content: ReactNode, isBackFace: boolean) => {
    const hidden = isBackFace !== isBack;
    const rotate = progress.interpolate({
      inputRange: [0, 1],
      outputRange: isBackFace ? ["180deg", "360deg"] : ["0deg", "180deg"],
    });
    return (
      <Animated.View
        pointerEvents={hidden ? "none" : "auto"}
        accessibilityElementsHidden={hidden}
        importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        style={[
          StyleSheet.absoluteFill,
          styles.face,
          {
            padding: spacing.md,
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
          faceStyle,
          {
            // Android can ignore backfaceVisibility, so swap opacity at halfway
            opacity: progress.interpolate({
              inputRange: [0, 0.5, 0.501, 1],
              outputRange: isBackFace ? [0, 0, 1, 1] : [1, 1, 0, 0],
              extrapolate: "clamp",
            }),
            transform: [
              { perspective: 1000 },
              direction === "horizontal"
                ? { rotateY: rotate }
                : { rotateX: rotate },
            ],
          },
        ]}
      >
        {content}
      </Animated.View>
    );
  };

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[{ alignSelf: "stretch", height }, style]}
        {...rest}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityHint={isBack ? "Shows the front" : "Shows the back"}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => setIsBack(!isBack)}
          style={styles.fill}
        >
          {face(front, false)}
          {face(back, true)}
        </Pressable>
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  face: { backfaceVisibility: "hidden", justifyContent: "center" },
});
