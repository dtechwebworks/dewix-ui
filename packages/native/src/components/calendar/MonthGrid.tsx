import { Pressable, StyleSheet, Text, View } from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import {
  addDays,
  formatDate,
  isOutOfRange,
  isSameDay,
  monthMatrix,
  startOfWeek,
  type WeekStart,
} from "../../utils/date";
import { weight, withAlpha } from "../../utils/style";
import type { CalendarBaseProps } from "./Calendar.types";

export function WeekdayRow({
  weekStartsOn,
  locale,
}: {
  weekStartsOn: WeekStart;
  locale?: string;
}) {
  const { theme } = useScopedTheme();
  const first = startOfWeek(new Date(2024, 0, 10), weekStartsOn);
  return (
    <View style={styles.week}>
      {Array.from({ length: 7 }, (_, i) => (
        <Text
          key={i}
          style={[
            styles.weekday,
            {
              color: theme.colors.textMuted,
              fontSize: theme.typography.fontSize.xs,
              fontWeight: weight(theme.typography.fontWeight.semibold),
            },
          ]}
        >
          {formatDate(addDays(first, i), { weekday: "short" }, locale)}
        </Text>
      ))}
    </View>
  );
}

type MonthGridProps = Pick<
  CalendarBaseProps,
  | "minDate"
  | "maxDate"
  | "isDateDisabled"
  | "markedDates"
  | "renderDay"
  | "locale"
> & {
  month: Date;
  weekStartsOn: WeekStart;
  onPressDay: (date: Date) => void;
  start?: Date | null;
  end?: Date | null;
  /** Draw the neighbouring months' days instead of blanks. */
  showOutside?: boolean;
};

export function MonthGrid({
  month,
  weekStartsOn,
  onPressDay,
  start,
  end,
  minDate,
  maxDate,
  isDateDisabled,
  markedDates,
  renderDay,
  locale,
  showOutside = false,
}: MonthGridProps) {
  const { theme } = useScopedTheme();
  const { colors, typography } = theme;
  const today = new Date();

  return (
    <View>
      {monthMatrix(month, weekStartsOn).map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((date) => {
            const outside = date.getMonth() !== month.getMonth();
            if (outside && !showOutside)
              return <View key={date.getTime()} style={styles.cell} />;
            const isStart = isSameDay(date, start);
            const isEnd = isSameDay(date, end);
            const selected = isStart || isEnd;
            const inRange = !!start && !!end && date >= start && date <= end;
            const disabled =
              isOutOfRange(date, minDate, maxDate) || !!isDateDisabled?.(date);
            const isToday = isSameDay(date, today);
            const marked = !!markedDates?.some((m) => isSameDay(m, date));
            return (
              <View key={date.getTime()} style={styles.cell}>
                {inRange && !isSameDay(start, end) ? (
                  <View
                    style={[
                      styles.band,
                      {
                        backgroundColor: withAlpha(colors.primary, 0.16),
                        start: isStart ? "50%" : 0,
                        end: isEnd ? "50%" : 0,
                      },
                    ]}
                  />
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={formatDate(
                    date,
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                    locale
                  )}
                  accessibilityState={{ selected, disabled }}
                  disabled={disabled}
                  onPress={() => onPressDay(date)}
                  style={({ pressed }) => [
                    styles.day,
                    { borderRadius: theme.radius.full },
                    isToday && {
                      borderWidth: theme.borders.width.thin,
                      borderColor: colors.primary,
                    },
                    selected && { backgroundColor: colors.primary },
                    pressed && { opacity: 0.6 },
                  ]}
                >
                  {renderDay ? (
                    renderDay({
                      date,
                      selected,
                      inRange,
                      today: isToday,
                      disabled,
                      marked,
                    })
                  ) : (
                    <Text
                      style={{
                        color: selected
                          ? colors.primaryForeground
                          : disabled || outside
                          ? colors.textMuted
                          : colors.text,
                        opacity: disabled ? 0.45 : 1,
                        fontSize: typography.fontSize.sm,
                        includeFontPadding: false,
                      }}
                    >
                      {date.getDate()}
                    </Text>
                  )}
                  {marked && !renderDay ? (
                    <View
                      style={[
                        styles.mark,
                        {
                          backgroundColor: selected
                            ? colors.primaryForeground
                            : colors.primary,
                        },
                      ]}
                    />
                  ) : null}
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: "row" },
  weekday: { flex: 1, textAlign: "center", paddingVertical: 6 },
  cell: { flex: 1, height: 44, alignItems: "center", justifyContent: "center" },
  band: { position: "absolute", top: 4, bottom: 4 },
  day: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  mark: {
    position: "absolute",
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
