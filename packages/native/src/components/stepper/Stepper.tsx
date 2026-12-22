import { forwardRef, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { CheckMark } from "../../utils/marks";
import { boxStyle, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import type { StepperProps } from "./Stepper.types";

const DOT = 30;

export const Stepper: ForwardRefComponent<
  StepperProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, StepperProps>(function Stepper(
  {
    steps,
    activeStep,
    defaultActiveStep = 0,
    onStepChange,
    orientation = "horizontal",
    tappable = false,
    color,
    theme: themeProp,
    bg,
    borderColor,
    borderWidth,
    radius,
    elevation,
    px,
    py,
    style,
    textStyle,
    ...rest
  },
  ref
) {
  const { theme } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [active, setActive] = useControllableState(
    activeStep,
    defaultActiveStep,
    onStepChange
  );
  const accent = color ?? colors.primary;
  const vertical = orientation === "vertical";

  return (
    <View
      ref={ref}
      style={[
        { alignSelf: "stretch", flexDirection: vertical ? "column" : "row" },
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
      {steps.map((step, i) => {
        const state = step.error
          ? "error"
          : i === active
          ? "active"
          : i < active
          ? "completed"
          : "upcoming";
        const tone =
          state === "error"
            ? colors.error
            : state === "upcoming"
            ? colors.border
            : accent;
        const filled = state === "completed" || state === "error";
        const line = (done: boolean, hidden: boolean) => [
          vertical ? styles.vLine : styles.hLine,
          {
            backgroundColor: hidden
              ? "transparent"
              : done
              ? accent
              : colors.border,
          },
        ];
        const dot = (
          <View
            style={[
              styles.dot,
              {
                borderRadius: theme.radius.full,
                borderColor: tone,
                borderWidth: theme.borders.width.medium,
                backgroundColor: filled ? tone : colors.background,
              },
            ]}
          >
            {state === "completed" ? (
              <CheckMark size={18} color={colors.primaryForeground} />
            ) : (
              <Text
                style={{
                  color: filled
                    ? colors.primaryForeground
                    : state === "active"
                    ? accent
                    : colors.textMuted,
                  fontSize: typography.fontSize.sm,
                  fontWeight: weight(typography.fontWeight.semibold),
                  includeFontPadding: false,
                }}
              >
                {state === "error" ? "!" : i + 1}
              </Text>
            )}
          </View>
        );
        const copy = (
          <View
            style={
              vertical
                ? [
                    styles.vCopy,
                    { paddingBottom: i < steps.length - 1 ? spacing.lg : 0 },
                  ]
                : styles.hCopy
            }
          >
            <Text
              style={[
                {
                  color:
                    state === "error"
                      ? colors.error
                      : state === "upcoming"
                      ? colors.textMuted
                      : colors.text,
                  fontSize: typography.fontSize.sm,
                  fontWeight: weight(typography.fontWeight.semibold),
                  textAlign: vertical ? "left" : "center",
                },
                textStyle,
              ]}
            >
              {step.title}
            </Text>
            {step.description ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: typography.fontSize.xs,
                  textAlign: vertical ? "left" : "center",
                }}
              >
                {step.description}
              </Text>
            ) : null}
          </View>
        );

        return (
          <Pressable
            key={i}
            accessible
            accessibilityRole={tappable ? "button" : "text"}
            accessibilityLabel={`Step ${i + 1} of ${steps.length}: ${
              step.title
            }, ${state}`}
            accessibilityState={{ selected: i === active }}
            disabled={!tappable}
            onPress={() => setActive(i)}
            style={({ pressed }) => [
              vertical
                ? [styles.vStep, { gap: spacing.sm }]
                : [styles.hStep, { gap: spacing.xs }],
              pressed && Platform.OS === "ios" && { opacity: 0.7 },
            ]}
          >
            {vertical ? (
              <View style={styles.vRail}>
                {dot}
                <View style={line(i < active, i === steps.length - 1)} />
              </View>
            ) : (
              <View style={styles.hRail}>
                <View style={line(i <= active, i === 0)} />
                {dot}
                <View style={line(i < active, i === steps.length - 1)} />
              </View>
            )}
            {copy}
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  hStep: { flex: 1, alignItems: "center", minHeight: 44 },
  hRail: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  hLine: { flex: 1, height: 2 },
  hCopy: { paddingHorizontal: 4 },
  vStep: { flexDirection: "row", minHeight: 44 },
  vRail: { alignItems: "center" },
  vLine: { flex: 1, width: 2, minHeight: 12 },
  vCopy: { flex: 1, paddingTop: 4, gap: 2 },
  dot: {
    width: DOT,
    height: DOT,
    alignItems: "center",
    justifyContent: "center",
  },
});
