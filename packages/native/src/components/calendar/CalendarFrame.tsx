import { forwardRef, useState, type ComponentRef, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import { addMonths, formatDate, startOfMonth } from "../../utils/date";
import { Chevron } from "../../utils/marks";
import { boxStyle, weight } from "../../utils/style";
import type { ForwardRefComponent } from "../../utils/types";
import { WheelPicker, WheelPickerGroup } from "../wheel-picker/WheelPicker";
import type { CalendarBaseProps } from "./Calendar.types";

type FrameProps = Omit<
  CalendarBaseProps,
  "isDateDisabled" | "markedDates" | "renderDay" | "weekStartsOn" | "children"
> & {
  initialMonth?: Date | null;
  children: (month: Date) => ReactNode;
};

/** Month navigation shared by Calendar and RangeCalendar. Tapping the title jumps to any month or year. */
export const CalendarFrame: ForwardRefComponent<
  FrameProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, FrameProps>(function CalendarFrame(
  {
    children,
    month,
    defaultMonth,
    initialMonth,
    onMonthChange,
    minDate,
    maxDate,
    locale,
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
  const { colors, typography } = theme;
  const [shown, setShown] = useControllableState(
    month,
    startOfMonth(defaultMonth ?? initialMonth ?? new Date()),
    onMonthChange
  );
  const [jumping, setJumping] = useState(false);
  const year = shown.getFullYear();
  const firstYear = Math.min(year, minDate?.getFullYear() ?? 1920);
  const lastYear = Math.max(
    year,
    maxDate?.getFullYear() ?? new Date().getFullYear() + 30
  );
  const canGoBack = !minDate || startOfMonth(shown) > startOfMonth(minDate);
  const canGoForward = !maxDate || startOfMonth(shown) < startOfMonth(maxDate);
  const title = formatDate(shown, { month: "long", year: "numeric" }, locale);

  const arrow = (direction: -1 | 1, enabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction < 0 ? "Previous month" : "Next month"}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={() => setShown(startOfMonth(addMonths(shown, direction)))}
      style={[styles.arrow, !enabled && styles.off]}
    >
      <Chevron
        direction={direction < 0 ? "left" : "right"}
        color={colors.text}
      />
    </Pressable>
  );

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          { alignSelf: "stretch" },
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
        <View style={styles.header}>
          {arrow(-1, canGoBack)}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${title}, choose month and year`}
            accessibilityState={{ expanded: jumping }}
            onPress={() => setJumping((j) => !j)}
            style={styles.title}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: typography.fontSize.md,
                fontWeight: weight(typography.fontWeight.semibold),
              }}
            >
              {title}
            </Text>
          </Pressable>
          {arrow(1, canGoForward)}
        </View>
        {jumping ? (
          <WheelPickerGroup style={styles.wheels} visibleCount={5}>
            <WheelPicker
              accessibilityLabel="Month"
              options={Array.from({ length: 12 }, (_, i) => ({
                value: String(i),
                label: formatDate(
                  new Date(2024, i, 1),
                  { month: "long" },
                  locale
                ),
              }))}
              value={String(shown.getMonth())}
              onValueChange={(m) => setShown(new Date(year, Number(m), 1))}
            />
            <WheelPicker
              accessibilityLabel="Year"
              options={Array.from(
                { length: lastYear - firstYear + 1 },
                (_, i) => ({
                  value: String(firstYear + i),
                  label: String(firstYear + i),
                })
              )}
              value={String(year)}
              onValueChange={(y) =>
                setShown(new Date(Number(y), shown.getMonth(), 1))
              }
            />
          </WheelPickerGroup>
        ) : (
          children(shown)
        )}
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center" },
  arrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  off: { opacity: 0.3 },
  wheels: { marginVertical: 32 },
});
