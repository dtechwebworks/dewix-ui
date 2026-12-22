import { addDays, startOfDay } from "../../utils/date";
import type { AgendaEvent } from "./Agenda.types";

export interface PlacedEvent {
  event: AgendaEvent;
  /** Minutes from midnight, clipped to the day. */
  from: number;
  to: number;
  column: number;
  columns: number;
  /** Events spanning midnight cannot be dragged. */
  movable: boolean;
}

const minutesInto = (day: Date, d: Date) =>
  d >= addDays(day, 1)
    ? 1440
    : d <= day
    ? 0
    : d.getHours() * 60 + d.getMinutes();

export function eventsOn(events: AgendaEvent[], date: Date) {
  const day = startOfDay(date);
  const next = addDays(day, 1);
  return events
    .filter((e) => e.start < next && e.end > day)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** Places overlapping events side by side. */
export function layoutDay(events: AgendaEvent[], date: Date): PlacedEvent[] {
  const day = startOfDay(date);
  const placed: PlacedEvent[] = [];
  let cluster: PlacedEvent[] = [];
  let columnEnds: number[] = [];
  let clusterEnd = 0;

  const flush = () => {
    cluster.forEach((p) => {
      p.columns = columnEnds.length;
    });
    cluster = [];
    columnEnds = [];
  };

  for (const event of eventsOn(events, day)) {
    const from = minutesInto(day, event.start);
    const to = Math.max(from + 15, minutesInto(day, event.end));
    if (from >= clusterEnd) flush();
    let column = columnEnds.findIndex((end) => end <= from);
    if (column < 0) column = columnEnds.length;
    columnEnds[column] = to;
    clusterEnd = Math.max(clusterEnd, to);
    const item = {
      event,
      from,
      to,
      column,
      columns: 1,
      movable: event.start >= day && event.end <= addDays(day, 1),
    };
    cluster.push(item);
    placed.push(item);
  }
  flush();
  return placed;
}
