import type { ViewProps } from "react-native";
import type { WeekStart } from "../../utils/date";
import type { ThemeProp } from "../../utils/types";

export type AgendaView = "day" | "week" | "month";

export interface AgendaEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: string;
}

export interface AgendaProps extends ViewProps {
  events: AgendaEvent[];
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: AgendaView;
  defaultView?: AgendaView;
  onViewChange?: (view: AgendaView) => void;
  defaultCollapsed?: boolean;
  onEventPress?: (event: AgendaEvent) => void;
  /** Enables drag and resize. Update `events` in response, or the event snaps back. */
  onEventChange?: (
    event: AgendaEvent,
    next: { start: Date; end: Date }
  ) => void;
  hourHeight?: number;
  snapMinutes?: number;
  /** Hour scrolled to on open. */
  initialHour?: number;
  weekStartsOn?: WeekStart;
  locale?: string;
  theme?: ThemeProp;
}
