import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { ThemeScope, useScopedTheme } from "../../utils/hooks";
import { boxStyle, textOverride, weight } from "../../utils/style";
import type {
  BoxStyleProps,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";
import { Button } from "../button/Button";

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
}

export interface EmptyStateProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const EmptyState: ForwardRefComponent<
  EmptyStateProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, EmptyStateProps>(function EmptyState(
  {
    icon,
    title,
    description,
    action,
    secondaryAction,
    children,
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
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          styles.root,
          { padding: spacing.xl, gap: spacing.sm },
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
        ]}
        {...rest}
      >
        {icon ? (
          <View
            style={[
              styles.icon,
              {
                backgroundColor: colors.surface,
                borderRadius: theme.radius.full,
              },
            ]}
          >
            {icon}
          </View>
        ) : null}
        <Text
          accessibilityRole="header"
          style={[
            styles.center,
            {
              color: colors.text,
              fontSize: typography.fontSize.lg,
              fontWeight: weight(typography.fontWeight.semibold),
            },
            textOverride({ color, fontSize, fontWeight }),
            textStyle,
          ]}
        >
          {title}
        </Text>
        {description ? (
          <Text
            style={[
              styles.center,
              {
                maxWidth: 300,
                color: colors.textMuted,
                fontSize: typography.fontSize.sm,
                lineHeight:
                  typography.fontSize.sm * typography.lineHeight.normal,
              },
            ]}
          >
            {description}
          </Text>
        ) : null}
        {children}
        {action || secondaryAction ? (
          <View
            style={[styles.actions, { gap: spacing.sm, marginTop: spacing.sm }]}
          >
            {secondaryAction ? (
              <Button
                title={secondaryAction.label}
                variant="outline"
                theme={scope}
                onPress={secondaryAction.onPress}
              />
            ) : null}
            {action ? (
              <Button
                title={action.label}
                theme={scope}
                onPress={action.onPress}
              />
            ) : null}
          </View>
        ) : null}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  icon: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  center: { textAlign: "center" },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
});
