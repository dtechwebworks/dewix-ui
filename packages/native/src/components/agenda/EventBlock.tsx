import { useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PanResponderGestureState,
} from "react-native";
import { useScopedTheme } from "../../utils/hooks";
import { addDays, pad2 } from "../../utils/date";
import { weight, withAlpha } from "../../utils/style";
import type { AgendaEvent } from "./Agenda.types";
import type { PlacedEvent } from "./layout";

interface EventBlockProps {
  placed: PlacedEvent;
  hourHeight: number;
  snapMinutes: number;
  /** Width of one day column, and how many days this column may move either way. */
  dayWidth: number;
  dayIndex: number;
  dayCount: number;
  editing: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  onChange: (event: AgendaEvent, next: { start: Date; end: Date }) => void;
}

const clock = (minutes: number) =>
  `${pad2(Math.floor(minutes / 60) % 24)}:${pad2(minutes % 60)}`;

export function EventBlock(props: EventBlockProps) {
  const { placed, hourHeight, editing, dayWidth } = props;
  const { theme } = useScopedTheme();
  const [delta, setDelta] = useState({ start: 0, end: 0, days: 0 });
  const latest = useRef(props);
  latest.current = props;
  const pending = useRef(delta);

  const update = (mode: "move" | "resize", g: PanResponderGestureState) => {
    const {
      placed: p,
      hourHeight: h,
      snapMinutes: snap,
      dayWidth: w,
      dayIndex,
      dayCount,
    } = latest.current;
    let minutes = Math.round(((g.dy / h) * 60) / snap) * snap;
    minutes =
      mode === "move"
        ? Math.min(1440 - p.to, Math.max(-p.from, minutes))
        : Math.min(1440 - p.to, Math.max(snap - (p.to - p.from), minutes));
    const days =
      mode === "move" && w
        ? Math.min(
            dayCount - 1 - dayIndex,
            Math.max(-dayIndex, Math.round(g.dx / w))
          )
        : 0;
    const next = { start: mode === "move" ? minutes : 0, end: minutes, days };
    pending.current = next;
    setDelta(next);
  };

  const finish = (commit: boolean) => {
    const { placed: p, onChange } = latest.current;
    const d = pending.current;
    pending.current = { start: 0, end: 0, days: 0 };
    setDelta(pending.current);
    if (!commit || (!d.start && !d.end && !d.days)) return;
    const shift = (date: Date, minutes: number) => {
      const moved = addDays(date, d.days);
      moved.setMinutes(moved.getMinutes() + minutes);
      return moved;
    };
    onChange(p.event, {
      start: shift(p.event.start, d.start),
      end: shift(p.event.end, d.end),
    });
  };

  const make = (mode: "move" | "resize") =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => update(mode, g),
      onPanResponderRelease: () => finish(true),
      onPanResponderTerminate: () => finish(false),
    });
  const move = useRef(make("move")).current;
  const resize = useRef(make("resize")).current;

  const color = placed.event.color ?? theme.colors.primary;
  const from = placed.from + delta.start;
  const to = placed.to + delta.end;
  const share = 100 / placed.columns;
  const range = `${clock(from)} – ${clock(to)}`;

  const body = (
    <View style={[styles.body, { borderLeftColor: color }]}>
      <Text
        numberOfLines={1}
        style={{
          color: theme.colors.text,
          fontSize: theme.typography.fontSize.xs,
          fontWeight: weight(theme.typography.fontWeight.semibold),
        }}
      >
        {placed.event.title}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          color: theme.colors.textMuted,
          fontSize: theme.typography.fontSize.xs - 2,
        }}
      >
        {range}
      </Text>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.block,
        {
          top: (from / 60) * hourHeight,
          height: Math.max(20, ((to - from) / 60) * hourHeight - 2),
          // while editing, use the whole column so there is room to grab
          left: editing ? 0 : `${placed.column * share}%`,
          width: editing ? "100%" : `${share}%`,
          borderRadius: theme.radius.sm,
          backgroundColor: theme.colors.background,
          transform: [{ translateX: delta.days * dayWidth }],
        },
        editing && [styles.editing, { borderColor: color }],
      ]}
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: withAlpha(color, 0.18),
            borderRadius: theme.radius.sm,
          },
        ]}
      />
      {editing ? (
        <>
          <View
            {...move.panHandlers}
            accessible
            accessibilityLabel={`${placed.event.title}, ${range}. Drag to move`}
            style={styles.fill}
          >
            {body}
          </View>
          <View
            {...resize.panHandlers}
            accessible
            accessibilityLabel="Drag to resize"
            hitSlop={{ top: 8, bottom: 16, left: 0, right: 0 }}
            style={styles.handle}
          >
            <View style={[styles.grip, { backgroundColor: color }]} />
          </View>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${placed.event.title}, ${range}`}
          onPress={props.onPress}
          onLongPress={props.onLongPress}
          style={styles.fill}
        >
          {body}
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  block: { position: "absolute", paddingRight: 1 },
  editing: { borderWidth: 2, zIndex: 2, elevation: 4 },
  fill: { flex: 1, overflow: "hidden" },
  body: {
    flex: 1,
    borderLeftWidth: 3,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  handle: {
    position: "absolute",
    bottom: -8,
    left: 0,
    right: 0,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  grip: { width: 32, height: 5, borderRadius: 3 },
});
