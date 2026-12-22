import { forwardRef, type ComponentRef } from "react";
import type { View } from "react-native";
import { useControllableState } from "../../utils/hooks";
import type { ForwardRefComponent } from "../../utils/types";
import type { CalendarProps } from "./Calendar.types";
import { CalendarFrame } from "./CalendarFrame";
import { MonthGrid, WeekdayRow } from "./MonthGrid";

export const Calendar: ForwardRefComponent<
  CalendarProps,
  ComponentRef<typeof View>
> = forwardRef<ComponentRef<typeof View>, CalendarProps>(function Calendar(
  {
    value,
    defaultValue = null,
    onValueChange,
    weekStartsOn = 0,
    isDateDisabled,
    markedDates,
    renderDay,
    ...rest
  },
  ref
) {
  const [selected, setSelected] = useControllableState<Date | null>(
    value,
    defaultValue,
    (d) => {
      if (d) onValueChange?.(d);
    }
  );
  return (
    <CalendarFrame ref={ref} initialMonth={selected} {...rest}>
      {(month) => (
        <>
          <WeekdayRow weekStartsOn={weekStartsOn} locale={rest.locale} />
          <MonthGrid
            month={month}
            weekStartsOn={weekStartsOn}
            start={selected}
            onPressDay={setSelected}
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
});
