import { forwardRef, type ComponentRef } from "react";
import type { View } from "react-native";
import { useControllableState } from "../../utils/hooks";
import { addDays } from "../../utils/date";
import type { ForwardRefComponent } from "../../utils/types";
import type { CalendarBaseProps } from "../calendar/Calendar.types";
import { CalendarFrame } from "../calendar/CalendarFrame";
import { MonthGrid, WeekdayRow } from "../calendar/MonthGrid";

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface RangeCalendarProps extends CalendarBaseProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

export const RangeCalendar: ForwardRefComponent<
  RangeCalendarProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, RangeCalendarProps>(
  function RangeCalendar(
    {
      value,
      defaultValue = { start: null, end: null },
      onValueChange,
      weekStartsOn = 0,
      isDateDisabled,
      markedDates,
      renderDay,
      ...rest
    },
    ref
  ) {
    const [range, setRange] = useControllableState(
      value,
      defaultValue,
      onValueChange
    );

    // a range may not jump over a disabled day
    const crossesDisabled = (from: Date, to: Date) => {
      for (let d = from; d <= to; d = addDays(d, 1))
        if (isDateDisabled?.(d)) return true;
      return false;
    };

    const press = (date: Date) => {
      const { start, end } = range;
      if (!start || end || date < start || crossesDisabled(start, date))
        setRange({ start: date, end: null });
      else setRange({ start, end: date });
    };

    return (
      <CalendarFrame ref={ref} initialMonth={range.start} {...rest}>
        {(month) => (
          <>
            <WeekdayRow weekStartsOn={weekStartsOn} locale={rest.locale} />
            <MonthGrid
              month={month}
              weekStartsOn={weekStartsOn}
              start={range.start}
              end={range.end}
              onPressDay={press}
              minDate={rest.minDate}
              maxDate={rest.maxDate}
              locale={rest.locale}
              isDateDisabled={isDateDisabled}
              markedDates={markedDates}
              renderDay={renderDay}
            />
          </>
        )}
      </CalendarFrame>
    );
  }
);
