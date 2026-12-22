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
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { boxStyle, shadowStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface SegmentOption {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentProps extends ViewProps, BoxStyleProps, TextStyleProps {
  options: SegmentOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: ComponentSize;
  disabled?: boolean;
  thumbColor?: string;
  theme?: ThemeProp;
}

export const Segment: ForwardRefComponent<
  SegmentProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SegmentProps>(function Segment(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    size = "md",
    disabled = false,
    thumbColor,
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
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, typography } = theme;
  const [current, setCurrent] = useControllableState(
    value,
    defaultValue ?? options[0]?.value ?? "",
    onValueChange
  );
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === current)
  );
  const [width, setWidth] = useState(0);
  const position = useRef(new Animated.Value(index)).current;
  const itemWidth = options.length ? width / options.length : 0;
  const height = { sm: 32, md: 40, lg: 48 }[size];

  useEffect(() => {
    Animated.spring(position, {
      toValue: index,
      bounciness: 2,
      speed: 18,
      useNativeDriver: true,
    }).start();
  }, [index, position]);

  return (
    <View
      ref={ref}
      accessibilityRole="radiogroup"
      style={[
        {
          alignSelf: "stretch",
          padding: 3,
          borderRadius: theme.radius.lg,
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
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <View
        style={styles.row}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                width: itemWidth,
                borderRadius: theme.radius.md,
                backgroundColor:
                  thumbColor ??
                  (theme.mode === "dark" ? colors.border : colors.background),
                transform: [
                  { translateX: Animated.multiply(position, itemWidth) },
                ],
              },
              shadowStyle(theme.shadows.sm, 2),
            ]}
          />
        ) : null}
        {options.map((option) => {
          const active = option.value === current;
          const off = disabled || !!option.disabled;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: active, disabled: off }}
              disabled={off}
              hitSlop={{
                top: (44 - Math.min(44, height)) / 2,
                bottom: (44 - Math.min(44, height)) / 2,
              }}
              onPress={() => {
                if (!active) setCurrent(option.value);
              }}
              style={({ pressed }) => [
                styles.item,
                { minHeight: height },
                pressed && Platform.OS !== "android" && { opacity: 0.6 },
                option.disabled && styles.disabled,
              ]}
            >
              {option.icon}
              <Text
                numberOfLines={1}
                style={[
                  {
                    color: active ? colors.text : colors.textMuted,
                    fontSize: typography.fontSize[size === "lg" ? "md" : "sm"],
                    fontWeight: weight(typography.fontWeight.semibold),
                    includeFontPadding: false,
                  },
                  textOverride({ color, fontSize, fontWeight }),
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  thumb: { position: "absolute", top: 0, bottom: 0, left: 0 },
  item: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  disabled: { opacity: 0.45 },
});
