import { forwardRef, useEffect, useRef, type ComponentRef } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  PanResponder,
  useWindowDimensions,
} from "react-native";
import { ThemeScope, usePresence, useScopedTheme } from "../../utils/hooks";
import {
  backdropColor,
  boxStyle,
  shadowStyle,
  weight,
} from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import type { BottomSheetProps, SheetHeight } from "./BottomSheet.types";

export const BottomSheet: ForwardRefComponent<
  BottomSheetProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, BottomSheetProps>(
  function BottomSheet(
    {
      visible,
      onClose,
      children,
      title,
      header,
      footer,
      height,
      snapPoints,
      initialSnapIndex = 0,
      onSnapChange,
      scrollable = true,
      keyboardAvoiding = true,
      dismissOnBackdrop = true,
      showHandle = true,
      bottomInset = Platform.OS === "ios" ? 34 : 16,
      theme: themeProp,
      bg,
      borderColor,
      borderWidth,
      radius,
      elevation,
      px,
      py,
      style,
      contentStyle,
      ...rest
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const { colors, spacing, typography } = theme;
    const screen = useWindowDimensions().height;
    const { mounted, progress } = usePresence(visible, 260);

    const toPx = (v: SheetHeight) => {
      const px_ =
        typeof v === "string"
          ? (parseFloat(v) / 100) * screen
          : v <= 1
          ? v * screen
          : v;
      return Math.min(px_, screen * 0.92);
    };
    const points = (snapPoints ?? (height !== undefined ? [height] : []))
      .map(toPx)
      .sort((a, b) => a - b);
    const fixed = points.length > 0;
    const startIndex = Math.min(
      Math.max(0, initialSnapIndex),
      Math.max(0, points.length - 1)
    );

    const dragY = useRef(new Animated.Value(0)).current;
    const sheetHeight = useRef(
      new Animated.Value(points[startIndex] ?? 0)
    ).current;
    const index = useRef(startIndex);
    const measured = useRef(0);
    const startHeight = useRef(0);
    const pointsKey = points.join(",");

    useEffect(() => {
      if (!visible) return;
      index.current = startIndex;
      dragY.setValue(0);
      sheetHeight.setValue(points[startIndex] ?? 0);
    }, [visible, pointsKey, startIndex]);

    const latest = useRef({ points, onClose, onSnapChange });
    latest.current = { points, onClose, onSnapChange };

    const settle = () =>
      Animated.spring(dragY, {
        toValue: 0,
        bounciness: 0,
        useNativeDriver: true,
      }).start();

    const responder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startHeight.current =
            latest.current.points[index.current] ?? measured.current;
        },
        onPanResponderMove: (_, g) => {
          const p = latest.current.points;
          const min = p[0];
          const max = p[p.length - 1];
          if (min === undefined || max === undefined) {
            dragY.setValue(Math.max(0, g.dy));
            return;
          }
          const target = startHeight.current - g.dy;
          sheetHeight.setValue(Math.min(max, Math.max(min, target)));
          dragY.setValue(Math.max(0, min - target));
        },
        onPanResponderRelease: (_, g) => {
          const {
            points: p,
            onClose: close,
            onSnapChange: changed,
          } = latest.current;
          const start = startHeight.current;
          const below = p[0] === undefined ? g.dy : p[0] - (start - g.dy);
          const flick =
            g.vy > 0.8 && g.dy > 0 && (p.length === 0 || index.current === 0);
          if (below > Math.min(120, start * 0.3) || flick) {
            close();
            return;
          }
          settle();
          if (p.length === 0) return;
          const projected = start - g.dy - g.vy * 150;
          const next = p.reduce(
            (best, point, i) =>
              Math.abs(point - projected) < Math.abs((p[best] ?? 0) - projected)
                ? i
                : best,
            0
          );
          if (next !== index.current) changed?.(next);
          index.current = next;
          Animated.spring(sheetHeight, {
            toValue: p[next] ?? start,
            bounciness: 0,
            useNativeDriver: false,
          }).start();
        },
        onPanResponderTerminate: settle,
      })
    ).current;

    if (!mounted) return null;

    const translateY = Animated.add(
      progress.interpolate({ inputRange: [0, 1], outputRange: [screen, 0] }),
      dragY
    );

    return (
      <ThemeScope.Provider value={scope}>
        <Modal
          visible
          transparent
          animationType="none"
          statusBarTranslucent
          onRequestClose={onClose}
        >
          <KeyboardAvoidingView
            enabled={keyboardAvoiding}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.root}
          >
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: backdropColor, opacity: progress },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close sheet"
                style={styles.flex}
                onPress={dismissOnBackdrop ? onClose : undefined}
              />
            </Animated.View>
            <Animated.View
              style={[styles.slider, { transform: [{ translateY }] }]}
            >
              <Animated.View
                ref={ref}
                accessibilityViewIsModal
                onLayout={(e) => {
                  measured.current = e.nativeEvent.layout.height;
                }}
                style={[
                  styles.sheet,
                  {
                    backgroundColor:
                      theme.mode === "dark"
                        ? colors.surface
                        : colors.background,
                    borderTopLeftRadius: theme.radius.xl,
                    borderTopRightRadius: theme.radius.xl,
                    paddingBottom: bottomInset,
                  },
                  shadowStyle(theme.shadows.lg, 16),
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
                  fixed && { height: sheetHeight },
                ]}
                {...rest}
              >
                <View {...responder.panHandlers}>
                  {showHandle ? (
                    <View
                      accessible
                      accessibilityLabel="Drag handle"
                      style={styles.handleZone}
                    >
                      <View
                        style={[
                          styles.handle,
                          {
                            backgroundColor: colors.border,
                            borderRadius: theme.radius.full,
                          },
                        ]}
                      />
                    </View>
                  ) : null}
                  {title ? (
                    <Text
                      accessibilityRole="header"
                      style={{
                        color: colors.text,
                        fontSize: typography.fontSize.lg,
                        fontWeight: weight(typography.fontWeight.semibold),
                        paddingHorizontal: spacing.md,
                        paddingBottom: spacing.sm,
                      }}
                    >
                      {title}
                    </Text>
                  ) : null}
                </View>
                {header ? (
                  <View
                    style={{
                      paddingHorizontal: spacing.md,
                      paddingBottom: spacing.sm,
                    }}
                  >
                    {header}
                  </View>
                ) : null}
                {scrollable ? (
                  <ScrollView
                    keyboardShouldPersistTaps="handled"
                    style={fixed ? styles.flex : styles.shrink}
                    contentContainerStyle={[
                      {
                        paddingHorizontal: spacing.md,
                        paddingBottom: spacing.sm,
                      },
                      contentStyle,
                    ]}
                  >
                    {children}
                  </ScrollView>
                ) : (
                  <View
                    style={[fixed ? styles.flex : styles.shrink, contentStyle]}
                  >
                    {children}
                  </View>
                )}
                {footer ? (
                  <View
                    style={{
                      paddingHorizontal: spacing.md,
                      paddingTop: spacing.sm,
                      gap: spacing.sm,
                    }}
                  >
                    {footer}
                  </View>
                ) : null}
              </Animated.View>
            </Animated.View>
          </KeyboardAvoidingView>
        </Modal>
      </ThemeScope.Provider>
    );
  }
);

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  flex: { flex: 1 },
  shrink: { flexGrow: 0, flexShrink: 1 },
  slider: { maxHeight: "92%", flexShrink: 1 },
  sheet: { flexShrink: 1, overflow: "hidden" },
  handleZone: { height: 44, alignItems: "center", justifyContent: "center" },
  handle: { width: 40, height: 4 },
});
