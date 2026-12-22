import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  ActivityIndicator,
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
import type { Theme, ThemeMode, ThemeRadius } from "@dewix/theme";
import { useDewixTheme } from "../../theme";
import type { ForwardRefComponent } from "../../utils/types";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonShape = "default" | "pill" | "square";

export interface ButtonProps
  extends Omit<PressableProps, "style" | "children"> {
  title?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  spinnerColor?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  rippleColor?: string;
  activeOpacity?: number;
  numberOfLines?: number;
  theme?: ThemeMode | Theme;
  bg?: string;
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  radius?: number | keyof ThemeRadius;
  elevation?: number;
  px?: number;
  py?: number;
  fontSize?: number;
  fontWeight?: TextStyle["fontWeight"];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: ForwardRefComponent<
  ButtonProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, ButtonProps>(
  function Button(
    {
      title,
      children,
      variant = "primary",
      size = "md",
      shape = "default",
      fullWidth = false,
      disabled = false,
      loading = false,
      loadingText,
      spinnerColor,
      leftIcon,
      rightIcon,
      rippleColor,
      activeOpacity = 0.85,
      hitSlop = 4,
      numberOfLines = 1,
      theme: themeProp,
      bg,
      color,
      borderColor,
      borderWidth,
      radius,
      elevation,
      px,
      py,
      fontSize,
      fontWeight: fontWeightProp,
      style,
      contentStyle,
      textStyle,
      accessibilityLabel,
      accessibilityState,
      android_ripple,
      onPress,
      ...rest
    },
    ref
  ) {
    const { theme } = useDewixTheme(themeProp);
    const {
      colors,
      borders,
      shadows,
      radius: themeRadius,
      spacing,
      typography,
      mode,
    } = theme;

    const isDisabled = disabled || loading;
    const label = loading && loadingText ? loadingText : (children ?? title);
    const resolvedAccessibilityLabel =
      accessibilityLabel ?? (typeof label === "string" ? label : undefined);

    const defaultFontWeight = String(
      typography.fontWeight.semibold
    ) as TextStyle["fontWeight"];

    const shapeStyle: ViewStyle =
      shape === "pill"
        ? { borderRadius: themeRadius.full }
        : shape === "square"
          ? { borderRadius: themeRadius.sm }
          : { borderRadius: themeRadius.md };

    const sizeConfig = {
      sm: {
        container: {
          minHeight: 36,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.sm,
        } as ViewStyle,
        text: {
          fontSize: typography.fontSize.sm,
          fontWeight: defaultFontWeight,
        } as TextStyle,
        gap: spacing.xs,
      },
      md: {
        container: {
          minHeight: 44,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.md,
        } as ViewStyle,
        text: {
          fontSize: typography.fontSize.md,
          fontWeight: defaultFontWeight,
        } as TextStyle,
        gap: spacing.xs,
      },
      lg: {
        container: {
          minHeight: 52,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
        } as ViewStyle,
        text: {
          fontSize: typography.fontSize.lg,
          fontWeight: defaultFontWeight,
        } as TextStyle,
        gap: spacing.sm,
      },
    }[size];

    const rippleLight = "rgba(255, 255, 255, 0.24)";
    const rippleDark =
      mode === "dark" ? "rgba(255, 255, 255, 0.14)" : "rgba(17, 24, 39, 0.12)";

    const primaryShadow: ViewStyle =
      Platform.select({
        ios: {
          shadowColor: shadows.sm.color,
          shadowOffset: { width: shadows.sm.offsetX, height: shadows.sm.offsetY },
          shadowOpacity: shadows.sm.opacity,
          shadowRadius: shadows.sm.blurRadius,
        },
        android: { elevation: 2 },
        default: {},
      }) ?? {};

    const variantConfig = {
      primary: {
        container: { backgroundColor: colors.primary, ...primaryShadow },
        text: { color: colors.primaryForeground },
        spinner: colors.primaryForeground,
        ripple: rippleLight,
      },
      secondary: {
        container: { backgroundColor: colors.secondary },
        text: { color: colors.secondaryForeground },
        spinner: colors.secondaryForeground,
        ripple: rippleDark,
      },
      outline: {
        container: {
          backgroundColor: "transparent",
          borderWidth: borders.width.thin,
          borderColor: colors.border,
        },
        text: { color: colors.text },
        spinner: colors.text,
        ripple: rippleDark,
      },
      ghost: {
        container: { backgroundColor: "transparent" },
        text: { color: colors.text },
        spinner: colors.text,
        ripple: rippleDark,
      },
      destructive: {
        container: { backgroundColor: colors.error },
        text: { color: colors.primaryForeground },
        spinner: colors.primaryForeground,
        ripple: rippleLight,
      },
      link: {
        container: {
          backgroundColor: "transparent",
          paddingHorizontal: 0,
          paddingVertical: spacing.xs,
          minHeight: 0,
        },
        text: {
          color: colors.primary,
          textDecorationLine: "underline" as const,
        },
        spinner: colors.primary,
        ripple: "transparent",
      },
    }[variant];

    const resolvedRadius =
      radius === undefined
        ? undefined
        : typeof radius === "number"
          ? radius
          : themeRadius[radius];

    const elevationStyle: ViewStyle | undefined =
      elevation === undefined
        ? undefined
        : elevation === 0
          ? { elevation: 0, shadowOpacity: 0 }
          : Platform.select({
              ios: {
                shadowColor: shadows.sm.color,
                shadowOffset: {
                  width: 0,
                  height: Math.max(1, Math.round(elevation / 2)),
                },
                shadowOpacity: Math.min(0.35, 0.08 + elevation * 0.025),
                shadowRadius: elevation * 1.2,
              },
              android: { elevation },
              default: {},
            });

    const customContainerStyle: ViewStyle = {
      ...(bg !== undefined && { backgroundColor: bg }),
      ...(borderColor !== undefined && { borderColor }),
      ...(borderWidth !== undefined && { borderWidth }),
      ...(resolvedRadius !== undefined && { borderRadius: resolvedRadius }),
      ...(px !== undefined && { paddingHorizontal: px }),
      ...(py !== undefined && { paddingVertical: py }),
      ...elevationStyle,
    };

    const customTextStyle: TextStyle = {
      ...(color !== undefined && { color }),
      ...(fontSize !== undefined && { fontSize }),
      ...(fontWeightProp !== undefined && { fontWeight: fontWeightProp }),
    };

    const resolvedRipple =
      android_ripple ??
      (Platform.OS === "android" && variant !== "link"
        ? { color: rippleColor ?? variantConfig.ripple, borderless: false }
        : undefined);

    const renderLabel = () => {
      if (label == null) return null;
      if (typeof label === "string" || typeof label === "number") {
        return (
          <Text
            numberOfLines={numberOfLines}
            style={[
              styles.text,
              sizeConfig.text,
              variantConfig.text,
              customTextStyle,
              textStyle,
            ]}
          >
            {label}
          </Text>
        );
      }
      return label;
    };

    return (
      <Pressable
        ref={ref}
        accessible
        accessibilityRole="button"
        accessibilityLabel={resolvedAccessibilityLabel}
        accessibilityState={{
          ...accessibilityState,
          disabled: isDisabled,
          busy: loading,
        }}
        disabled={isDisabled}
        hitSlop={hitSlop}
        android_ripple={resolvedRipple}
        onPress={isDisabled ? undefined : onPress}
        style={({ pressed }) => [
          styles.root,
          shapeStyle,
          sizeConfig.container,
          variantConfig.container,
          customContainerStyle,
          fullWidth && styles.fullWidth,
          isDisabled && styles.disabled,
          pressed &&
            !isDisabled &&
            Platform.OS === "ios" && { opacity: activeOpacity },
          style,
        ]}
        {...rest}
      >
        <View style={[styles.content, { gap: sizeConfig.gap }, contentStyle]}>
          {loading ? (
            <ActivityIndicator
              size="small"
              color={spinnerColor ?? color ?? variantConfig.spinner}
            />
          ) : (
            leftIcon
          )}
          {renderLabel()}
          {!loading && rightIcon}
        </View>
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    textAlign: "center",
    includeFontPadding: false,
  },
});