import { forwardRef, useState, type ComponentRef } from "react";
import type { Pressable } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { formatDate } from "../../utils/date";
import { PickerField, type FieldProps } from "../../utils/PickerField";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Calendar } from "../calendar/Calendar";
import type { CalendarProps } from "../calendar/Calendar.types";

export interface DatePickerProps extends FieldProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
  formatValue?: (date: Date) => string;
  calendarProps?: Omit<
    CalendarProps,
    "value" | "defaultValue" | "onValueChange" | "theme"
  >;
}

export const DatePicker: ForwardRefComponent<
  DatePickerProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, DatePickerProps>(
  function DatePicker(
    {
      value,
      defaultValue = null,
      onValueChange,
      formatValue,
      calendarProps,
      placeholder = "Select date",
      theme: themeProp,
      ...field
    },
    ref
  ) {
    const { scope } = useScopedTheme(themeProp);
    const [date, setDate] = useControllableState<Date | null>(
      value,
      defaultValue,
      (d) => {
        if (d) onValueChange?.(d);
      }
    );
    const [open, setOpen] = useState(false);
    const format =
      formatValue ??
      ((d: Date) =>
        formatDate(
          d,
          { day: "numeric", month: "short", year: "numeric" },
          calendarProps?.locale
        ));

    return (
      <>
        <PickerField
          ref={ref}
          {...field}
          theme={scope}
          placeholder={placeholder}
          open={open}
          onPress={() => setOpen(true)}
          text={date ? format(date) : undefined}
        />
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={field.label ?? placeholder}
          theme={scope}
        >
          <Calendar
            {...calendarProps}
            value={date}
            onValueChange={(d) => {
              setDate(d);
              setOpen(false);
            }}
          />
        </BottomSheet>
      </>
    );
  }
);
