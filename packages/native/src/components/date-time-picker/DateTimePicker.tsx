import { forwardRef, useState, type ComponentRef } from "react";
import type { Pressable } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { formatDate } from "../../utils/date";
import { PickerField, type FieldProps } from "../../utils/PickerField";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Button } from "../button/Button";
import { Calendar } from "../calendar/Calendar";
import type { CalendarProps } from "../calendar/Calendar.types";
import { Segment } from "../segment/Segment";
import { TimeWheels, formatTime, roundToStep } from "../time-picker/TimeWheels";

export interface DateTimePickerProps extends FieldProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
  use12Hour?: boolean;
  minuteStep?: number;
  calendarProps?: Omit<
    CalendarProps,
    "value" | "defaultValue" | "onValueChange" | "theme"
  >;
}

export const DateTimePicker: ForwardRefComponent<
  DateTimePickerProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, DateTimePickerProps>(
  function DateTimePicker(
    {
      value,
      defaultValue = null,
      onValueChange,
      use12Hour = false,
      minuteStep = 1,
      calendarProps,
      placeholder = "Select date and time",
      theme: themeProp,
      ...field
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const [date, setDate] = useControllableState<Date | null>(
      value,
      defaultValue,
      (d) => {
        if (d) onValueChange?.(d);
      }
    );
    const [draft, setDraft] = useState(() => new Date());
    const [tab, setTab] = useState("date");
    const [open, setOpen] = useState(false);
    const time = { hour: draft.getHours(), minute: draft.getMinutes() };
    const withTime = (day: Date, hour: number, minute: number) =>
      new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);

    const show = () => {
      const base = date ?? new Date();
      const rounded = roundToStep(
        { hour: base.getHours(), minute: base.getMinutes() },
        minuteStep
      );
      setDraft(withTime(base, rounded.hour, rounded.minute));
      setTab("date");
      setOpen(true);
    };

    return (
      <>
        <PickerField
          ref={ref}
          {...field}
          theme={scope}
          placeholder={placeholder}
          open={open}
          onPress={show}
          text={
            date
              ? `${formatDate(
                  date,
                  { day: "numeric", month: "short", year: "numeric" },
                  calendarProps?.locale
                )}, ${formatTime(
                  { hour: date.getHours(), minute: date.getMinutes() },
                  use12Hour
                )}`
              : undefined
          }
        />
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={field.label ?? placeholder}
          theme={scope}
          scrollable={false}
          contentStyle={{ paddingHorizontal: theme.spacing.md }}
          header={
            <Segment
              theme={scope}
              value={tab}
              onValueChange={setTab}
              options={[
                { value: "date", label: "Date" },
                { value: "time", label: "Time" },
              ]}
            />
          }
          footer={
            <Button
              title="Done"
              theme={scope}
              onPress={() => {
                setDate(draft);
                setOpen(false);
              }}
            />
          }
        >
          {tab === "date" ? (
            <Calendar
              {...calendarProps}
              value={draft}
              onValueChange={(d) =>
                setDraft(withTime(d, time.hour, time.minute))
              }
            />
          ) : (
            <TimeWheels
              value={time}
              use12Hour={use12Hour}
              minuteStep={minuteStep}
              onChange={(t) => setDraft(withTime(draft, t.hour, t.minute))}
            />
          )}
        </BottomSheet>
      </>
    );
  }
);
