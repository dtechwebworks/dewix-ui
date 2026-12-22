import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ThemeScope,
  useControllableState,
  useScopedTheme,
} from "../../utils/hooks";
import {
  addDays,
  addMonths,
  formatDate,
  isSameDay,
  monthMatrix,
  pad2,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "../../utils/date";
import { Chevron } from "../../utils/marks";
import { weight, withAlpha } from "../../utils/style";
import type { ForwardRefComponent, ScrollHandle } from "../../utils/types";
import { MonthGrid, WeekdayRow } from "../calendar/MonthGrid";
import { Segment } from "../segment/Segment";
import type { AgendaProps, AgendaView } from "./Agenda.types";
import { EventBlock } from "./EventBlock";
import { eventsOn, layoutDay } from "./layout";

const ROW = 44;
const GUTTER = 44;
const VIEWS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

/** Three pages (previous, current, next) that snap back to the middle after each swipe. */
function Carousel({
  pageKey,
  enabled,
  height,
  onShift,
  renderPage,
}: {
  pageKey: string;
  enabled: boolean;
  height: number;
  onShift: (step: number) => void;
  renderPage: (offset: number) => ReactNode;
}) {
  const scroller = useRef<ScrollHandle | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (width) scroller.current?.scrollTo({ x: width, animated: false });
  }, [pageKey, width]);

  return (
    <View
      style={{ flex: 1, height }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <ScrollView
          ref={(node) => {
            scroller.current = node;
          }}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          scrollEnabled={enabled}
          contentOffset={{ x: width, y: 0 }}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const step = Math.round(e.nativeEvent.contentOffset.x / width) - 1;
            if (step !== 0) onShift(step);
          }}
        >
          {[-1, 0, 1].map((offset) => (
            <View
              key={offset}
              style={{ width, height }}
              accessibilityElementsHidden={offset !== 0}
              importantForAccessibility={
                offset === 0 ? "auto" : "no-hide-descendants"
              }
            >
              {renderPage(offset)}
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

export const Agenda: ForwardRefComponent<
  AgendaProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, AgendaProps>(function Agenda(
  {
    events,
    date,
    defaultDate,
    onDateChange,
    view,
    defaultView = "day",
    onViewChange,
    defaultCollapsed = true,
    onEventPress,
    onEventChange,
    hourHeight = 56,
    snapMinutes = 15,
    initialHour = 8,
    weekStartsOn = 0,
    locale,
    theme: themeProp,
    style,
    ...rest
  },
  ref
) {
  const { theme, scope } = useScopedTheme(themeProp);
  const { colors, spacing, typography } = theme;
  const [selected, setSelected] = useControllableState(
    date,
    defaultDate ?? startOfDay(new Date()),
    onDateChange
  );
  const [mode, setMode] = useControllableState<AgendaView>(
    view,
    defaultView,
    onViewChange
  );
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [editingId, setEditingId] = useState<string>();
  const [bodyWidth, setBodyWidth] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(0);
  const vertical = useRef<ScrollHandle | null>(null);
  const expand = useRef(new Animated.Value(defaultCollapsed ? 0 : 1)).current;

  useEffect(() => {
    Animated.timing(expand, {
      toValue: collapsed ? 0 : 1,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [collapsed, expand]);

  const month = startOfMonth(selected);
  const weekRow = Math.max(
    0,
    monthMatrix(month, weekStartsOn).findIndex((w) =>
      w.some((d) => isSameDay(d, selected))
    )
  );
  const dayCount = mode === "week" ? 7 : 1;
  const firstDay =
    mode === "week"
      ? startOfWeek(selected, weekStartsOn)
      : startOfDay(selected);
  const dayWidth = Math.max(0, bodyWidth - GUTTER) / dayCount;
  const pick = (d: Date) => {
    setEditingId(undefined);
    setSelected(d);
  };
  const shift = (step: number) =>
    pick(
      mode === "month"
        ? addMonths(selected, step)
        : addDays(selected, step * dayCount)
    );
  const strong = {
    color: colors.text,
    fontWeight: weight(typography.fontWeight.semibold),
  };
  const marked = events.map((e) => e.start);

  const timePage = (offset: number) => (
    <View style={styles.row}>
      {Array.from({ length: dayCount }, (_, dayIndex) => {
        const day = addDays(firstDay, offset * dayCount + dayIndex);
        return (
          <View
            key={dayIndex}
            style={[styles.column, { borderLeftColor: colors.border }]}
          >
            {Array.from({ length: 24 }, (_, h) => (
              <Pressable
                key={h}
                accessible={false}
                onPress={() => setEditingId(undefined)}
                style={{
                  height: hourHeight,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                }}
              />
            ))}
            {layoutDay(events, day).map((placed) => (
              <EventBlock
                key={placed.event.id}
                placed={placed}
                hourHeight={hourHeight}
                snapMinutes={snapMinutes}
                dayWidth={dayWidth}
                dayIndex={dayIndex}
                dayCount={dayCount}
                editing={offset === 0 && editingId === placed.event.id}
                onPress={() => onEventPress?.(placed.event)}
                onLongPress={
                  onEventChange && placed.movable
                    ? () => setEditingId(placed.event.id)
                    : undefined
                }
                onChange={(event, next) => onEventChange?.(event, next)}
              />
            ))}
          </View>
        );
      })}
    </View>
  );

  const monthPage = (offset: number) => {
    const shown = addMonths(month, offset);
    return (
      <View style={styles.fill}>
        {monthMatrix(shown, weekStartsOn).map((week, w) => (
          <View
            key={w}
            style={[
              styles.row,
              styles.fill,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.border,
              },
            ]}
          >
            {week.map((day) => {
              const list = eventsOn(events, day);
              const outside = day.getMonth() !== shown.getMonth();
              return (
                <Pressable
                  key={day.getTime()}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatDate(
                    day,
                    { day: "numeric", month: "long" },
                    locale
                  )}, ${list.length} events`}
                  onPress={() => {
                    pick(day);
                    setMode("day");
                  }}
                  style={[
                    styles.monthCell,
                    isSameDay(day, selected) && {
                      backgroundColor: withAlpha(colors.primary, 0.12),
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: outside ? colors.textMuted : colors.text,
                      fontSize: typography.fontSize.xs,
                      textAlign: "center",
                    }}
                  >
                    {day.getDate()}
                  </Text>
                  {list.slice(0, 2).map((e) => (
                    <Text
                      key={e.id}
                      numberOfLines={1}
                      style={[
                        styles.chip,
                        {
                          color: colors.text,
                          backgroundColor: withAlpha(
                            e.color ?? colors.primary,
                            0.25
                          ),
                        },
                      ]}
                    >
                      {e.title}
                    </Text>
                  ))}
                  {list.length > 2 ? (
                    <Text style={[styles.chip, { color: colors.textMuted }]}>
                      +{list.length - 2}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <ThemeScope.Provider value={scope}>
      <View
        ref={ref}
        style={[
          {
            flex: 1,
            alignSelf: "stretch",
            backgroundColor: colors.background,
            gap: spacing.xs,
          },
          style,
        ]}
        {...rest}
      >
        <View style={[styles.header, { gap: spacing.sm }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: !collapsed }}
            disabled={mode === "month"}
            onPress={() => setCollapsed((c) => !c)}
            style={[styles.header, styles.fill, { gap: spacing.sm }]}
          >
            <Text style={[strong, { fontSize: typography.fontSize.lg }]}>
              {formatDate(selected, { month: "long", year: "numeric" }, locale)}
            </Text>
            {mode === "month" ? null : (
              <Chevron
                direction={collapsed ? "down" : "up"}
                color={colors.textMuted}
              />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              editingId ? setEditingId(undefined) : pick(startOfDay(new Date()))
            }
            style={styles.textButton}
          >
            <Text
              style={[
                strong,
                { color: colors.primary, fontSize: typography.fontSize.sm },
              ]}
            >
              {editingId ? "Done" : "Today"}
            </Text>
          </Pressable>
        </View>
        <Segment
          size="sm"
          theme={scope}
          options={VIEWS}
          value={mode}
          onValueChange={(v) => {
            setEditingId(undefined);
            setMode(v as AgendaView);
          }}
        />
        <WeekdayRow weekStartsOn={weekStartsOn} locale={locale} />
        {mode === "month" ? null : (
          <Animated.View
            style={[
              styles.clip,
              {
                height: expand.interpolate({
                  inputRange: [0, 1],
                  outputRange: [ROW, ROW * 6],
                }),
              },
            ]}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    translateY: expand.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-weekRow * ROW, 0],
                    }),
                  },
                ],
              }}
            >
              <MonthGrid
                month={month}
                weekStartsOn={weekStartsOn}
                start={selected}
                onPressDay={pick}
                markedDates={marked}
                locale={locale}
                showOutside
              />
            </Animated.View>
          </Animated.View>
        )}
        {mode === "week" ? (
          <View style={[styles.row, { paddingLeft: GUTTER }]}>
            {Array.from({ length: 7 }, (_, i) => {
              const day = addDays(firstDay, i);
              return (
                <Text
                  key={i}
                  numberOfLines={1}
                  style={[
                    styles.fill,
                    {
                      textAlign: "center",
                      fontSize: typography.fontSize.xs,
                      color: isSameDay(day, new Date())
                        ? colors.primary
                        : colors.textMuted,
                    },
                  ]}
                >
                  {formatDate(day, { weekday: "narrow" }, locale)}{" "}
                  {day.getDate()}
                </Text>
              );
            })}
          </View>
        ) : null}
        <View
          style={styles.fill}
          onLayout={(e) => {
            setBodyWidth(e.nativeEvent.layout.width);
            setBodyHeight(e.nativeEvent.layout.height);
          }}
        >
          {mode === "month" ? (
            <Carousel
              pageKey={`m${month.getTime()}`}
              enabled
              height={bodyHeight}
              onShift={shift}
              renderPage={monthPage}
            />
          ) : (
            <ScrollView
              ref={(node) => {
                vertical.current = node;
              }}
              nestedScrollEnabled
              scrollEnabled={!editingId}
              contentOffset={{ x: 0, y: initialHour * hourHeight }}
              onContentSizeChange={() =>
                vertical.current?.scrollTo({
                  y: initialHour * hourHeight,
                  animated: false,
                })
              }
            >
              <View style={styles.row}>
                <View style={{ width: GUTTER }}>
                  {Array.from({ length: 24 }, (_, h) => (
                    <Text
                      key={h}
                      style={{
                        height: hourHeight,
                        color: colors.textMuted,
                        fontSize: typography.fontSize.xs - 2,
                      }}
                    >
                      {pad2(h)}:00
                    </Text>
                  ))}
                </View>
                <Carousel
                  pageKey={`${mode}${firstDay.getTime()}`}
                  enabled={!editingId}
                  height={hourHeight * 24}
                  onShift={shift}
                  renderPage={timePage}
                />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </ThemeScope.Provider>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: "row" },
  header: { flexDirection: "row", alignItems: "center", minHeight: 44 },
  textButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  clip: { overflow: "hidden" },
  column: { flex: 1, borderLeftWidth: StyleSheet.hairlineWidth },
  monthCell: { flex: 1, overflow: "hidden", paddingHorizontal: 1, gap: 1 },
  chip: { fontSize: 9, paddingHorizontal: 2, borderRadius: 3 },
});
