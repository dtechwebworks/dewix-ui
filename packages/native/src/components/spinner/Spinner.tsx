import { forwardRef, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewProps,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { backdropColor, shadowStyle, textOverride } from "../../utils/style";
import type {
  ComponentSize,
  ForwardRefComponent,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface SpinnerProps extends ViewProps, Omit<TextStyleProps, "color"> {
  size?: ComponentSize | number;
  color?: string;
  label?: string;
  theme?: ThemeProp;
  textStyle?: StyleProp<TextStyle>;
}

export const Spinner: ForwardRefComponent<
  SpinnerProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SpinnerProps>(function Spinner(
  {
    size = "md",
    color,
    label,
    theme: themeProp,
    fontSize,
    fontWeight,
    style,
    textStyle,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const dim =
    typeof size === "number" ? size : { sm: 16, md: 24, lg: 36 }[size];
  const tint = color ?? theme.colors.primary;

  return (
    <View
      ref={ref}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? "Loading"}
      accessibilityState={{ busy: true }}
      style={[styles.root, { gap: theme.spacing.sm }, style]}
      {...rest}
    >
      <View style={[styles.center, { width: dim, height: dim }]}>
        {/* iOS has no numeric sizes, so scale the 20pt indicator there */}
        {Platform.OS === "android" ? (
          <ActivityIndicator size={dim} color={tint} />
        ) : (
          <ActivityIndicator
            size="small"
            color={tint}
            style={{ transform: [{ scale: dim / 20 }] }}
          />
        )}
      </View>
      {label ? (
        <Text
          style={[
            {
              color: theme.colors.textMuted,
              fontSize: theme.typography.fontSize.sm,
            },
            textOverride({ fontSize, fontWeight }),
            textStyle,
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
});

export interface SpinnerOverlayProps extends SpinnerProps {
  visible: boolean;
  /** Android back button. The overlay blocks all touches. */
  onRequestClose?: () => void;
}

export const SpinnerOverlay: ForwardRefComponent<
  SpinnerOverlayProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, SpinnerOverlayProps>(
  function SpinnerOverlay(
    { visible, onRequestClose, size = "lg", theme: themeProp, ...rest },
    ref
  ) {
    const { theme } = useScopedTheme(themeProp);
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onRequestClose ?? (() => {})}
      >
        <View
          accessibilityViewIsModal
          style={[styles.overlay, { backgroundColor: backdropColor }]}
        >
          <View
            style={[
              {
                backgroundColor: theme.colors.surface,
                padding: theme.spacing.lg,
                borderRadius: theme.radius.lg,
                minWidth: 112,
              },
              shadowStyle(theme.shadows.lg, 8),
            ]}
          >
            <Spinner ref={ref} size={size} theme={themeProp} {...rest} />
          </View>
        </View>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  root: { alignItems: "center" },
  center: { alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center" },
});
