import type { ReactNode } from "react";
import type { ViewProps } from "react-native";
import type { WeekStart } from "../../utils/date";
import type { BoxStyleProps, ThemeProp } from "../../utils/types";

export interface DayInfo {
  date: Date;
  selected: boolean;
  inRange: boolean;
  today: boolean;
  disabled: boolean;
  marked: boolean;
}

export interface CalendarBaseProps extends ViewProps, BoxStyleProps {
  /** Visible month (controlled). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** BCP 47 tag for month and weekday names. Defaults to the device locale. */
  locale?: string;
  /** 0 = Sunday. */
  weekStartsOn?: WeekStart;
  markedDates?: Date[];
  /** Replaces the inside of a day cell. */
  renderDay?: (info: DayInfo) => ReactNode;
  theme?: ThemeProp;
}

export interface CalendarProps extends CalendarBaseProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
}
