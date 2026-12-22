import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { Chevron } from "../../utils/marks";
import { boxStyle, rippleFor, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import type {
  AccordionItemProps,
  AccordionProps,
  AccordionVariant,
} from "./Accordion.types";

interface AccordionContextValue {
  open: string[];
  toggle: (value: string) => void;
  variant: AccordionVariant;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const toList = (v: string | string[] | undefined) =>
  v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : [];

export const Accordion: ForwardRefComponent<
  AccordionProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AccordionProps>(function Accordion(
  {
    children,
    type = "single",
    value,
    defaultValue,
    onValueChange,
    variant = "bordered",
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
  const [open, setOpen] = useControllableState<string[]>(
    toList(value),
    toList(defaultValue) ?? [],
    (next) => {
      const emit = onValueChange as
        | ((v: string | string[]) => void)
        | undefined;
      emit?.(type === "multiple" ? next : next[0] ?? "");
    }
  );
  const toggle = (item: string) =>
    setOpen(
      open.includes(item)
        ? open.filter((v) => v !== item)
        : type === "multiple"
        ? [...open, item]
        : [item]
    );

  return (
    <ThemeScope.Provider value={scope}>
      <AccordionContext.Provider value={{ open, toggle, variant }}>
        <View
          ref={ref}
          style={[
            { alignSelf: "stretch" },
            variant === "bordered" && {
              borderWidth: theme.borders.width.thin,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              overflow: "hidden",
            },
            variant === "separated" && { gap: theme.spacing.sm },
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
          {children}
        </View>
      </AccordionContext.Provider>
    </ThemeScope.Provider>
  );
});

export const AccordionItem: ForwardRefComponent<
  AccordionItemProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AccordionItemProps>(
  function AccordionItem(
    {
      value,
      title,
      subtitle,
      icon,
      triggerIcon,
      disabled = false,
      children,
      style,
      contentStyle,
      textStyle,
      ...rest
    },
    ref
  ) {
    const accordion = useContext(AccordionContext);
    if (!accordion)
      throw new Error("AccordionItem must be used inside <Accordion>");
    const { theme } = useScopedTheme();
    const { colors, spacing, typography } = theme;
    const expanded = accordion.open.includes(value);
    const [contentHeight, setContentHeight] = useState(0);
    // height needs the JS driver, rotation can use the native one, so they are separate values
    const size = useRef(new Animated.Value(expanded ? 1 : 0)).current;
    const turn = useRef(new Animated.Value(expanded ? 1 : 0)).current;

    useEffect(() => {
      const toValue = expanded ? 1 : 0;
      Animated.timing(size, {
        toValue,
        duration: 220,
        useNativeDriver: false,
      }).start();
      Animated.timing(turn, {
        toValue,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }, [expanded, size, turn]);

    return (
      <View
        ref={ref}
        style={[
          accordion.variant === "bordered" && {
            borderBottomWidth: theme.borders.width.thin,
            borderBottomColor: colors.border,
          },
          accordion.variant === "separated" && {
            borderWidth: theme.borders.width.thin,
            borderColor: colors.border,
            borderRadius: theme.radius.lg,
            backgroundColor: colors.surface,
            overflow: "hidden",
          },
          style,
        ]}
        {...rest}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ expanded, disabled }}
          disabled={disabled}
          android_ripple={{ color: rippleFor(theme) }}
          onPress={() => accordion.toggle(value)}
          style={({ pressed }) => [
            styles.trigger,
            {
              paddingHorizontal: accordion.variant === "ghost" ? 0 : spacing.md,
              paddingVertical: spacing.sm,
              gap: spacing.sm,
            },
            pressed && Platform.OS === "ios" && { opacity: 0.7 },
            disabled && styles.disabled,
          ]}
        >
          {icon}
          <View style={styles.copy}>
            <Text
              style={[
                {
                  color: colors.text,
                  fontSize: typography.fontSize.md,
                  fontWeight: weight(typography.fontWeight.medium),
                },
                textStyle,
              ]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.sm,
                }}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
          <Animated.View
            style={[
              styles.icon,
              {
                transform: [
                  {
                    rotate: turn.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "180deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            {triggerIcon ?? (
              <Chevron direction="down" color={colors.textMuted} />
            )}
          </Animated.View>
        </Pressable>
        <Animated.View
          pointerEvents={expanded ? "auto" : "none"}
          accessibilityElementsHidden={!expanded}
          importantForAccessibility={expanded ? "auto" : "no-hide-descendants"}
          style={[
            styles.clip,
            {
              height: size.interpolate({
                inputRange: [0, 1],
                outputRange: [0, contentHeight],
              }),
              opacity: size,
            },
          ]}
        >
          {/* absolute, so it can be measured while the parent is collapsed */}
          <View
            onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
            style={[
              styles.measure,
              {
                paddingHorizontal:
                  accordion.variant === "ghost" ? 0 : spacing.md,
                paddingBottom: spacing.md,
              },
              contentStyle,
            ]}
          >
            {typeof children === "string" ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.sm,
                  lineHeight:
                    typography.fontSize.sm * typography.lineHeight.normal,
                }}
              >
                {children}
              </Text>
            ) : (
              children
            )}
          </View>
        </Animated.View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  trigger: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  copy: { flex: 1, gap: 2 },
  icon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  clip: { overflow: "hidden" },
  measure: { position: "absolute", top: 0, left: 0, right: 0 },
  disabled: { opacity: 0.5 },
});
