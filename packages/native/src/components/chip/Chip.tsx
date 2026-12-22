import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  Platform,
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
import {
  boxStyle,
  getTone,
  rippleFor,
  textOverride,
  weight,
} from "../../utils/style";
import type {
  BoxStyleProps,
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
  ToneColor,
  ToneVariant,
} from "../../utils/types";

export type ChipVariant = ToneVariant;
export type ChipColor = ToneColor;
export type ChipSize = ComponentSize;

export interface ChipProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps,
    TextStyleProps {
  label: string;
  variant?: ChipVariant;
  colorScheme?: ChipColor;
  size?: ChipSize;
  selectable?: boolean;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onClose?: () => void;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  avatar?: ReactNode;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Chip: ForwardRefComponent<
  ChipProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, ChipProps>(function Chip(
  {
    label,
    variant = "subtle",
    colorScheme = "primary",
    size = "md",
    selectable = false,
    selected,
    defaultSelected = false,
    onSelectedChange,
    onClose,
    onPress,
    disabled,
    leftIcon,
    rightIcon,
    avatar,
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
    textStyle,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const [isSelected, setSelected] = useControllableState(
    selected,
    defaultSelected,
    onSelectedChange
  );
  // a selectable chip is outlined until picked, then solid
  const tone = getTone(
    theme,
    colorScheme,
    selectable ? (isSelected ? "solid" : "outline") : variant
  );
  const height = { sm: 28, md: 36, lg: 44 }[size];
  const font = {
    sm: theme.typography.fontSize.xs,
    md: theme.typography.fontSize.sm,
    lg: theme.typography.fontSize.md,
  }[size];
  const slop = Math.max(0, (44 - height) / 2);
  const interactive = selectable || !!onPress;
  const textColor = color ?? tone.fg;

  return (
    <View
      style={[
        styles.root,
        {
          minHeight: height,
          borderRadius: theme.radius.full,
          backgroundColor: tone.bg,
          borderColor: tone.border,
          borderWidth: theme.borders.width.thin,
        },
        boxStyle(theme, { bg, borderColor, borderWidth, radius, elevation }),
        disabled && styles.disabled,
        style,
      ]}
    >
      <Pressable
        ref={ref}
        accessibilityRole={interactive ? "button" : "text"}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{
          disabled: !!disabled,
          ...(selectable && { selected: isSelected }),
        }}
        disabled={disabled || !interactive}
        hitSlop={{ top: slop, bottom: slop }}
        android_ripple={interactive ? { color: rippleFor(theme) } : undefined}
        onPress={(e) => {
          if (selectable) setSelected(!isSelected);
          onPress?.(e);
        }}
        style={({ pressed }) => [
          styles.body,
          {
            gap: theme.spacing.xs,
            paddingLeft:
              px ?? (avatar ? theme.spacing.xs : theme.spacing.sm + 4),
            paddingRight:
              px ?? (onClose ? theme.spacing.xs : theme.spacing.sm + 4),
            paddingVertical: py,
          },
          pressed && Platform.OS === "ios" && { opacity: 0.7 },
        ]}
        {...rest}
      >
        {avatar}
        {leftIcon}
        <Text
          numberOfLines={1}
          style={[
            styles.text,
            {
              color: textColor,
              fontSize: font,
              fontWeight: weight(theme.typography.fontWeight.medium),
            },
            textOverride({ fontSize, fontWeight }),
            textStyle,
          ]}
        >
          {label}
        </Text>
        {rightIcon}
      </Pressable>
      {onClose ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
          disabled={disabled}
          hitSlop={{ top: slop + 4, bottom: slop + 4, right: 12, left: 4 }}
          onPress={onClose}
          style={{
            paddingLeft: theme.spacing.xs,
            paddingRight: theme.spacing.sm + 2,
          }}
        >
          <Text style={[styles.text, { color: textColor, fontSize: font }]}>
            ✕
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  body: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  text: { includeFontPadding: false },
  disabled: { opacity: 0.5 },
});
