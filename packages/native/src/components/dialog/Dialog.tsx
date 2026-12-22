import { forwardRef, type ComponentRef } from "react";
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
} from "react-native";
import { ThemeScope, usePresence, useScopedTheme } from "../../utils/hooks";
import {
  backdropColor,
  boxStyle,
  shadowStyle,
  weight,
} from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import { Button } from "../button/Button";
import type { DialogProps } from "./Dialog.types";

export const Dialog: ForwardRefComponent<
  DialogProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, DialogProps>(function Dialog(
  {
    visible,
    onClose,
    title,
    description,
    content,
    children,
    actions,
    confirmText,
    cancelText,
    onConfirm,
    onCancel,
    confirmVariant = "primary",
    confirmLoading = false,
    size = "md",
    dismissOnBackdrop = true,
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
    textStyle,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const { mounted, progress } = usePresence(visible, 180);
  if (!mounted) return null;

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
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[styles.root, { padding: spacing.lg }]}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: backdropColor, opacity: progress },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              style={styles.flex}
              onPress={dismissOnBackdrop ? onClose : undefined}
            />
          </Animated.View>
          <Animated.View
            ref={ref}
            accessibilityViewIsModal
            style={[
              styles.card,
              {
                maxWidth: { sm: 300, md: 380, lg: 520 }[size],
                padding: spacing.lg,
                gap: spacing.sm,
                borderRadius: theme.radius.xl,
                backgroundColor:
                  theme.mode === "dark" ? colors.surface : colors.background,
              },
              shadowStyle(theme.shadows.lg, 12),
              boxStyle(theme, {
                bg,
                borderColor,
                borderWidth,
                radius,
                elevation,
                px,
                py,
              }),
              {
                opacity: progress,
                transform: [
                  {
                    scale: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.92, 1],
                    }),
                  },
                ],
              },
              style,
            ]}
            {...rest}
          >
            {title ? (
              <Text
                accessibilityRole="header"
                style={[
                  {
                    color: colors.text,
                    fontSize: typography.fontSize.xl,
                    fontWeight: weight(typography.fontWeight.semibold),
                  },
                  textStyle,
                ]}
              >
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text
                style={[
                  {
                    color: colors.textMuted,
                    fontSize: typography.fontSize.md,
                    lineHeight:
                      typography.fontSize.md * typography.lineHeight.normal,
                  },
                  textStyle,
                ]}
              >
                {description}
              </Text>
            ) : null}
            {content || children ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
                contentContainerStyle={[{ gap: spacing.sm }, contentStyle]}
              >
                {content}
                {children}
              </ScrollView>
            ) : null}
            {actions || confirmText || cancelText ? (
              <View
                style={[
                  styles.actions,
                  { gap: spacing.sm, marginTop: spacing.sm },
                ]}
              >
                {actions ?? (
                  <>
                    {cancelText ? (
                      <Button
                        title={cancelText}
                        variant="outline"
                        theme={scope}
                        onPress={onCancel ?? onClose}
                      />
                    ) : null}
                    {confirmText ? (
                      <Button
                        title={confirmText}
                        variant={confirmVariant}
                        theme={scope}
                        loading={confirmLoading}
                        onPress={onConfirm ?? onClose}
                      />
                    ) : null}
                  </>
                )}
              </View>
            ) : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center" },
  flex: { flex: 1 },
  card: { width: "100%", maxHeight: "85%" },
  scroll: { flexGrow: 0, flexShrink: 1 },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
});
