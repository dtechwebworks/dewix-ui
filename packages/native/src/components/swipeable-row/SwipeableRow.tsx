import { forwardRef, useRef, type ComponentRef, type ReactNode } from "react";
import {
  Animated,
  I18nManager,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { boxStyle, getTone, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  ThemeProp,
  ToneColor,
} from "../../utils/types";

export interface SwipeAction {
  key: string;
  label: string;
  icon?: ReactNode;
  colorScheme?: ToneColor;
  onPress: () => void;
}

export interface SwipeableRowProps extends ViewProps, BoxStyleProps {
  children: ReactNode;
  /** Revealed by swiping toward the logical end (right in LTR). */
  startActions?: SwipeAction[];
  /** Revealed by swiping toward the logical start (left in LTR). */
  endActions?: SwipeAction[];
  actionWidth?: number;
  /** A long swipe runs the outermost action. */
  fullSwipe?: boolean;
  disabled?: boolean;
  onOpenChange?: (side: "start" | "end" | null) => void;
  theme?: ThemeProp;
}

export const SwipeableRow: ForwardRefComponent<
  SwipeableRowProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SwipeableRowProps>(
  function SwipeableRow(
    {
      children,
      startActions = [],
      endActions = [],
      actionWidth = 76,
      fullSwipe = false,
      disabled = false,
      onOpenChange,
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
    // `offset` is logical: positive reveals the start rail. translateX is physical, so flip it in RTL.
    const sign = I18nManager.isRTL ? -1 : 1;
    const offset = useRef(new Animated.Value(0)).current;
    const resting = useRef(0);
    const rowWidth = useRef(0);
    const latest = useRef({
      startActions,
      endActions,
      actionWidth,
      fullSwipe,
      disabled,
      onOpenChange,
    });
    latest.current = {
      startActions,
      endActions,
      actionWidth,
      fullSwipe,
      disabled,
      onOpenChange,
    };

    const moveTo = (to: number) => {
      resting.current = to;
      Animated.spring(offset, {
        toValue: to,
        bounciness: 0,
        useNativeDriver: true,
      }).start();
      latest.current.onOpenChange?.(to > 0 ? "start" : to < 0 ? "end" : null);
    };

    const release = (dx: number, vx: number) => {
      const s = latest.current;
      const position = resting.current + dx * sign;
      const actions = position > 0 ? s.startActions : s.endActions;
      const open = actions.length * s.actionWidth;
      if (!open) return moveTo(0);
      if (
        s.fullSwipe &&
        Math.abs(position) > Math.max(open + 40, rowWidth.current * 0.6)
      ) {
        moveTo(0);
        // outermost: first start action, last end action
        actions[position > 0 ? 0 : actions.length - 1]?.onPress();
        return;
      }
      const projected = position + vx * sign * 100;
      moveTo(
        Math.abs(projected) > open / 2 &&
          Math.sign(projected) === Math.sign(position)
          ? Math.sign(position) * open
          : 0
      );
    };

    const responder = useRef(
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !latest.current.disabled &&
          Math.abs(g.dx) > 10 &&
          Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => offset.stopAnimation(),
        onPanResponderMove: (_, g) => {
          const s = latest.current;
          const max = s.startActions.length
            ? s.fullSwipe
              ? rowWidth.current
              : s.startActions.length * s.actionWidth
            : 0;
          const min = s.endActions.length
            ? -(s.fullSwipe
                ? rowWidth.current
                : s.endActions.length * s.actionWidth)
            : 0;
          offset.setValue(
            Math.min(max, Math.max(min, resting.current + g.dx * sign))
          );
        },
        onPanResponderRelease: (_, g) => release(g.dx, g.vx),
        onPanResponderTerminate: () => moveTo(0),
      })
    ).current;

    const rail = (actions: SwipeAction[], side: "start" | "end") =>
      actions.length ? (
        <Animated.View
          style={[
            styles.rail,
            side === "start" ? { start: 0 } : { end: 0 },
            {
              opacity: offset.interpolate({
                inputRange: side === "start" ? [0, 8] : [-8, 0],
                outputRange: side === "start" ? [0, 1] : [1, 0],
                extrapolate: "clamp",
              }),
            },
          ]}
        >
          {actions.map((action) => {
            const tone = getTone(
              theme,
              action.colorScheme ?? "secondary",
              "solid"
            );
            return (
              <Pressable
                key={action.key}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                onPress={() => {
                  moveTo(0);
                  action.onPress();
                }}
                style={[
                  styles.action,
                  { width: actionWidth, backgroundColor: tone.bg },
                ]}
              >
                {action.icon}
                <Text
                  numberOfLines={1}
                  style={{
                    color: tone.fg,
                    fontSize: theme.typography.fontSize.xs,
                    fontWeight: weight(theme.typography.fontWeight.semibold),
                  }}
                >
                  {action.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      ) : null;

    const all = [...startActions, ...endActions];

    return (
      <View
        ref={ref}
        onLayout={(e) => {
          rowWidth.current = e.nativeEvent.layout.width;
        }}
        accessibilityActions={all.map((a) => ({ name: a.key, label: a.label }))}
        onAccessibilityAction={(e) =>
          all.find((a) => a.key === e.nativeEvent.actionName)?.onPress()
        }
        style={[
          styles.root,
          boxStyle(theme, { borderColor, borderWidth, radius, elevation }),
          style,
        ]}
        {...rest}
      >
        {rail(startActions, "start")}
        {rail(endActions, "end")}
        <Animated.View
          {...responder.panHandlers}
          style={[
            {
              backgroundColor: bg ?? theme.colors.background,
              paddingHorizontal: px,
              paddingVertical: py,
              transform: [{ translateX: Animated.multiply(offset, sign) }],
            },
          ]}
        >
          {children}
        </Animated.View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", overflow: "hidden" },
  rail: { position: "absolute", top: 0, bottom: 0, flexDirection: "row" },
  action: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: 44,
  },
});
