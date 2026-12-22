import { forwardRef, useRef, useState, type ComponentRef } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { shadowStyle, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import type { SliderProps } from "./Slider.types";

const THUMB = 24;

function snap(raw: number, min: number, max: number, step: number) {
  const clamped = Math.min(max, Math.max(min, raw));
  // the ends stay reachable even when (max - min) is not a multiple of step
  if (step <= 0 || clamped === min || clamped === max) return clamped;
  const decimals = (String(step).split(".")[1] ?? "").length;
  const stepped = min + Math.round((clamped - min) / step) * step;
  return Math.min(max, Number(stepped.toFixed(decimals)));
}

export const Slider: ForwardRefComponent<
  SliderProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    onValueChange,
    onSlidingComplete,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue = false,
    formatValue = String,
    disabled = false,
    trackColor,
    fillColor,
    thumbColor,
    theme: themeProp,
    style,
    textStyle,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [current, setCurrent] = useControllableState(
    value,
    defaultValue ?? min,
    onValueChange
  );
  const [width, setWidth] = useState(0);

  // PanResponder is created once, so it reads the latest props through this ref.
  const latest = useRef({
    width,
    min,
    max,
    step,
    disabled,
    current,
    setCurrent,
    onSlidingComplete,
  });
  latest.current = {
    width,
    min,
    max,
    step,
    disabled,
    current,
    setCurrent,
    onSlidingComplete,
  };
  const drag = useRef({ startX: 0, value: current });

  const update = (x: number) => {
    const s = latest.current;
    const travel = s.width - THUMB;
    if (travel <= 0) return;
    const next = snap(
      s.min + ((x - THUMB / 2) / travel) * (s.max - s.min),
      s.min,
      s.max,
      s.step
    );
    if (next !== drag.current.value) {
      drag.current.value = next;
      s.setCurrent(next);
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.current.disabled,
      onMoveShouldSetPanResponder: () => !latest.current.disabled,
      // stops a parent ScrollView from taking over mid-drag
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        drag.current = {
          startX: e.nativeEvent.locationX,
          value: latest.current.current,
        };
        update(drag.current.startX);
      },
      onPanResponderMove: (_, g) => update(drag.current.startX + g.dx),
      onPanResponderRelease: () =>
        latest.current.onSlidingComplete?.(drag.current.value),
      onPanResponderTerminate: () =>
        latest.current.onSlidingComplete?.(drag.current.value),
    })
  ).current;

  const ratio =
    max > min ? (Math.min(max, Math.max(min, current)) - min) / (max - min) : 0;
  const left = ratio * Math.max(0, width - THUMB);
  const labelStyle = {
    color: colors.text,
    fontSize: typography.fontSize.sm,
    fontWeight: weight(typography.fontWeight.medium),
  };

  const nudge = (direction: 1 | -1) => {
    const next = snap(
      current + direction * (step || (max - min) / 10),
      min,
      max,
      step
    );
    setCurrent(next);
    onSlidingComplete?.(next);
  };

  return (
    <View
      ref={ref}
      style={[{ gap: spacing.xs }, disabled && styles.disabled, style]}
      {...rest}
    >
      {label || showValue ? (
        <View style={styles.header}>
          <Text style={[labelStyle, textStyle]}>{label}</Text>
          {showValue ? (
            <Text style={[labelStyle, { color: colors.textMuted }, textStyle]}>
              {formatValue(current)}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        {...responder.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: formatValue(current) }}
        accessibilityState={{ disabled }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => {
          if (!disabled)
            nudge(e.nativeEvent.actionName === "increment" ? 1 : -1);
        }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.touch}
      >
        {/* pointerEvents none keeps locationX relative to the touch area */}
        <View
          pointerEvents="none"
          style={[
            styles.track,
            {
              backgroundColor: trackColor ?? colors.border,
              borderRadius: theme.radius.full,
            },
          ]}
        >
          <View
            style={{
              width: left + THUMB / 2,
              height: "100%",
              backgroundColor: fillColor ?? colors.primary,
              borderRadius: theme.radius.full,
            }}
          />
        </View>
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              left,
              borderRadius: theme.radius.full,
              backgroundColor: thumbColor ?? colors.primaryForeground,
              borderColor: fillColor ?? colors.primary,
              borderWidth: theme.borders.width.medium,
            },
            shadowStyle(theme.shadows.md, 3),
          ]}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between" },
  touch: { height: 44, justifyContent: "center" },
  track: { height: 6 },
  thumb: {
    position: "absolute",
    top: (44 - THUMB) / 2,
    width: THUMB,
    height: THUMB,
  },
  disabled: { opacity: 0.5 },
});
