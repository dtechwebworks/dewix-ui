import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, rippleFor, shadowStyle } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  ThemeProp,
} from "../../utils/types";
import { Text, type TextProps } from "../text/Text";

export type CardVariant = "elevated" | "outlined" | "filled";

export interface CardProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps {
  children?: ReactNode;
  variant?: CardVariant;
  activeOpacity?: number;
  rippleColor?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
}

export const Card: ForwardRefComponent<
  CardProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, CardProps>(function Card(
  {
    children,
    variant = "elevated",
    onPress,
    onLongPress,
    disabled,
    activeOpacity = 0.85,
    rippleColor,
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
  const { colors, borders } = theme;
  const variantStyle: ViewStyle = {
    elevated: {
      backgroundColor:
        theme.mode === "dark" ? colors.surface : colors.background,
      ...shadowStyle(theme.shadows.md, 4),
    },
    outlined: {
      backgroundColor: colors.background,
      borderWidth: borders.width.thin,
      borderColor: colors.border,
    },
    filled: { backgroundColor: colors.surface },
  }[variant];
  const base: StyleProp<ViewStyle> = [
    { borderRadius: theme.radius.lg, paddingVertical: theme.spacing.sm },
    variantStyle,
    boxStyle(theme, {
      bg,
      borderColor,
      borderWidth,
      radius,
      elevation,
      px,
      py,
    }),
  ];

  return (
    <ThemeScope.Provider value={scope}>
      {onPress || onLongPress ? (
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled}
          onPress={onPress}
          onLongPress={onLongPress}
          android_ripple={{ color: rippleColor ?? rippleFor(theme) }}
          style={({ pressed }) => [
            base,
            styles.clip,
            pressed && Platform.OS === "ios" && { opacity: activeOpacity },
            disabled && styles.disabled,
            style,
          ]}
          {...rest}
        >
          {children}
        </Pressable>
      ) : (
        <View ref={ref} style={[base, style]} {...(rest as ViewProps)}>
          {children}
        </View>
      )}
    </ThemeScope.Provider>
  );
});

export interface CardSectionProps extends ViewProps {
  theme?: ThemeProp;
}

function createSection(
  name: string,
  extra: (spacing: number) => ViewStyle
): ForwardRefComponent<CardSectionProps, ComponentRef<typeof View>> {
  const Section = forwardRef<ComponentRef<typeof View>, CardSectionProps>(
    function Section({ theme: themeProp, style, children, ...rest }, ref) {
      const { theme, scope } = useScopedTheme(themeProp);
      return (
        <ThemeScope.Provider value={scope}>
          <View
            ref={ref}
            style={[
              {
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
              },
              extra(theme.spacing.sm),
              style,
            ]}
            {...rest}
          >
            {children}
          </View>
        </ThemeScope.Provider>
      );
    }
  );
  Section.displayName = name;
  return Section;
}

export const CardHeader: ForwardRefComponent<
  CardSectionProps,
  ComponentRef<typeof View>
> = createSection("CardHeader", () => ({ gap: 4 }));
export const CardContent: ForwardRefComponent<
  CardSectionProps,
  ComponentRef<typeof View>
> = createSection("CardContent", (gap) => ({ gap }));
export const CardFooter: ForwardRefComponent<
  CardSectionProps,
  ComponentRef<typeof View>
> = createSection("CardFooter", (gap) => ({
  flexDirection: "row",
  alignItems: "center",
  flexWrap: "wrap",
  gap,
}));

export function CardTitle(props: TextProps) {
  return <Text variant="h4" {...props} />;
}

export function CardDescription(props: TextProps) {
  return <Text variant="bodySmall" color="textMuted" {...props} />;
}

const styles = StyleSheet.create({
  clip: { overflow: Platform.OS === "android" ? "hidden" : "visible" },
  disabled: { opacity: 0.5 },
});
