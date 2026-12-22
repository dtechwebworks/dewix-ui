import { forwardRef, useEffect, useRef, type ComponentRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { shadowStyle, weight } from "../../utils/style";
import type {
  ComponentSize,
  ForwardRefComponent,
  ThemeProp,
} from "../../utils/types";

export interface SwitchProps
  extends Omit<PressableProps, "style" | "children"> {
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (value: boolean) => void;
  label?: string;
  description?: string;
  labelPosition?: "left" | "right";
  size?: ComponentSize;
  activeColor?: string;
  inactiveColor?: string;
  thumbColor?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Switch: ForwardRefComponent<
  SwitchProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, SwitchProps>(function Switch(
  {
    value,
    defaultValue = false,
    onValueChange,
    label,
    description,
    labelPosition = "right",
    size = "md",
    activeColor,
    inactiveColor,
    thumbColor,
    disabled,
    onPress,
    theme: themeProp,
    style,
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [on, setOn] = useControllableState(value, defaultValue, onValueChange);
  const progress = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: on ? 1 : 0,
      bounciness: 4,
      speed: 18,
      useNativeDriver: true,
    }).start();
  }, [on, progress]);

  const dims = {
    sm: { w: 36, h: 20 },
    md: { w: 46, h: 26 },
    lg: { w: 56, h: 32 },
  }[size];
  const thumb = dims.h - 4;
  const track = {
    width: dims.w,
    height: dims.h,
    borderRadius: theme.radius.full,
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={description}
      accessibilityState={{ checked: on, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={label ? 0 : { top: 12, bottom: 12, left: 4, right: 4 }}
      onPress={(e) => {
        setOn(!on);
        onPress?.(e);
      }}
      style={[
        styles.row,
        { gap: spacing.sm, minHeight: label ? 44 : dims.h },
        labelPosition === "left" && styles.reverse,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <View
        style={[track, { backgroundColor: inactiveColor ?? colors.border }]}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            track,
            {
              backgroundColor: activeColor ?? colors.primary,
              opacity: progress,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumb,
              height: thumb,
              borderRadius: theme.radius.full,
              backgroundColor: thumbColor ?? colors.primaryForeground,
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, dims.w - thumb - 4],
                  }),
                },
              ],
            },
            shadowStyle(theme.shadows.md, 2),
          ]}
        />
      </View>
      {label || description ? (
        <View style={[styles.copy, labelPosition === "left" && styles.grow]}>
          {label ? (
            <Text
              style={[
                {
                  color: colors.text,
                  fontSize: typography.fontSize.md,
                  fontWeight: weight(typography.fontWeight.medium),
                  includeFontPadding: false,
                },
                textStyle,
              ]}
            >
              {label}
            </Text>
          ) : null}
          {description ? (
            <Text
              style={{
                color: colors.textMuted,
                fontSize: typography.fontSize.sm,
              }}
            >
              {description}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  reverse: { flexDirection: "row-reverse" },
  thumb: { position: "absolute", top: 2, left: 2 },
  copy: { flexShrink: 1, gap: 2 },
  grow: { flex: 1 },
  disabled: { opacity: 0.5 },
});
