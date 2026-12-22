import { forwardRef, useState, type ComponentRef } from "react";
import type { Pressable } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { formatDate } from "../../utils/date";
import { PickerField, type FieldProps } from "../../utils/PickerField";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Button } from "../button/Button";
import {
  RangeCalendar,
  type DateRange,
  type RangeCalendarProps,
} from "../range-calendar/RangeCalendar";

export interface DateRangePickerProps extends FieldProps {
  value?: DateRange;
  defaultValue?: DateRange;
  /** Fires on Apply, with both ends set. */
  onValueChange?: (range: DateRange) => void;
  calendarProps?: Omit<
    RangeCalendarProps,
    "value" | "defaultValue" | "onValueChange" | "theme"
  >;
}

export const DateRangePicker: ForwardRefComponent<
  DateRangePickerProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, DateRangePickerProps>(
  function DateRangePicker(
    {
      value,
      defaultValue = { start: null, end: null },
      onValueChange,
      calendarProps,
      placeholder = "Select dates",
      theme: themeProp,
      ...field
    },
    ref
  ) {
    const { scope } = useScopedTheme(themeProp);
    const [range, setRange] = useControllableState(
      value,
      defaultValue,
      onValueChange
    );
    const [draft, setDraft] = useState(range);
    const [open, setOpen] = useState(false);
    const format = (d: Date) =>
      formatDate(
        d,
        { day: "numeric", month: "short", year: "numeric" },
        calendarProps?.locale
      );

    return (
      <>
        <PickerField
          ref={ref}
          {...field}
          theme={scope}
          placeholder={placeholder}
          open={open}
          onPress={() => {
            setDraft(range);
            setOpen(true);
          }}
          text={
            range.start && range.end
              ? `${format(range.start)} – ${format(range.end)}`
              : undefined
          }
        />
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={field.label ?? placeholder}
          theme={scope}
          footer={
            <Button
              title="Apply"
              theme={scope}
              disabled={!draft.start || !draft.end}
              onPress={() => {
                setRange(draft);
                setOpen(false);
              }}
            />
          }
        >
          <RangeCalendar
            {...calendarProps}
            value={draft}
            onValueChange={setDraft}
          />
        </BottomSheet>
      </>
    );
  }
);
