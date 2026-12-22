import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentRef,
} from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { shadowStyle, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import type { ToastProps } from "./Toast.types";

export const Toast: ForwardRefComponent<
  ToastProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, ToastProps>(function Toast(
  {
    message,
    title,
    variant = "info",
    position = "top",
    duration = 4000,
    action,
    visible = true,
    onDismiss,
    theme: themeProp,
    style,
    textStyle,
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const progress = useRef(new Animated.Value(0)).current;
  const panX = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(progress, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => dismissRef.current());
  }, [progress]);

  useEffect(() => {
    Animated.spring(progress, {
      toValue: 1,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  }, [progress]);

  useEffect(() => {
    if (!visible) {
      close();
      return;
    }
    if (duration <= 0) return;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [visible, duration, close]);

  const settle = () =>
    Animated.spring(panX, { toValue: 0, useNativeDriver: true }).start();
  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => panX.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > 80 || Math.abs(g.vx) > 0.8) {
          Animated.timing(panX, {
            toValue: Math.sign(g.dx) * 500,
            duration: 150,
            useNativeDriver: true,
          }).start(close);
        } else {
          settle();
        }
      },
      onPanResponderTerminate: settle,
    })
  ).current;

  return (
    <Animated.View
      ref={ref}
      {...responder.panHandlers}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.root,
        {
          backgroundColor:
            theme.mode === "dark" ? colors.surface : colors.background,
          borderRadius: theme.radius.lg,
          borderWidth: theme.borders.width.thin,
          borderColor: colors.border,
        },
        shadowStyle(theme.shadows.lg, 8),
        {
          opacity: progress,
          transform: [
            { translateX: panX },
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [position === "top" ? -40 : 40, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: colors[variant] }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, message].filter(Boolean).join(". ")}
        accessibilityHint="Dismisses this message"
        onPress={close}
        style={[styles.body, { padding: spacing.sm + spacing.xs }]}
      >
        {title ? (
          <Text
            style={[
              {
                color: colors.text,
                fontSize: typography.fontSize.sm,
                fontWeight: weight(typography.fontWeight.semibold),
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        ) : null}
        <Text
          style={[
            {
              color: title ? colors.textMuted : colors.text,
              fontSize: typography.fontSize.sm,
            },
            textStyle,
          ]}
        >
          {message}
        </Text>
      </Pressable>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            action.onPress();
            close();
          }}
          style={[styles.action, { paddingHorizontal: spacing.md }]}
        >
          <Text
            style={{
              color: colors.primary,
              fontSize: typography.fontSize.sm,
              fontWeight: weight(typography.fontWeight.semibold),
            }}
          >
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignSelf: "stretch" },
  stripe: { width: 4, marginVertical: 8, marginLeft: 8, borderRadius: 2 },
  body: { flex: 1, minHeight: 48, justifyContent: "center", gap: 2 },
  action: {
    minWidth: 44,
    minHeight: 44,
    alignSelf: "center",
    justifyContent: "center",
  },
});
