import { forwardRef, useState, type ComponentRef } from "react";
import type { Pressable } from "react-native";
import { useControllableState, useScopedTheme } from "../../utils/hooks";
import { PickerField, type FieldProps } from "../../utils/PickerField";
import type { ForwardRefComponent } from "../../utils/types";
import { BottomSheet } from "../bottom-sheet/BottomSheet";
import { Button } from "../button/Button";
import {
  TimeWheels,
  formatTime,
  roundToStep,
  type TimeValue,
} from "./TimeWheels";

export interface TimePickerProps extends FieldProps {
  value?: TimeValue | null;
  defaultValue?: TimeValue | null;
  onValueChange?: (time: TimeValue) => void;
  use12Hour?: boolean;
  minuteStep?: number;
}

export const TimePicker: ForwardRefComponent<
  TimePickerProps,
  ComponentRef<typeof Pressable>
> = forwardRef<ComponentRef<typeof Pressable>, TimePickerProps>(
  function TimePicker(
    {
      value,
      defaultValue = null,
      onValueChange,
      use12Hour = false,
      minuteStep = 1,
      placeholder = "Select time",
      theme: themeProp,
      ...field
    },
    ref
  ) {
    const { theme, scope } = useScopedTheme(themeProp);
    const [time, setTime] = useControllableState<TimeValue | null>(
      value,
      defaultValue,
      (t) => {
        if (t) onValueChange?.(t);
      }
    );
    const [draft, setDraft] = useState<TimeValue>({ hour: 9, minute: 0 });
    const [open, setOpen] = useState(false);
    const show = () => {
      const now = new Date();
      setDraft(
        roundToStep(
          time ?? { hour: now.getHours(), minute: now.getMinutes() },
          minuteStep
        )
      );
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
          text={time ? formatTime(time, use12Hour) : undefined}
        />
        <BottomSheet
          visible={open}
          onClose={() => setOpen(false)}
          title={field.label ?? placeholder}
          theme={scope}
          scrollable={false}
          contentStyle={{ paddingHorizontal: theme.spacing.md }}
          footer={
            <Button
              title="Done"
              theme={scope}
              onPress={() => {
                setTime(draft);
                setOpen(false);
              }}
            />
          }
        >
          <TimeWheels
            value={draft}
            onChange={setDraft}
            use12Hour={use12Hour}
            minuteStep={minuteStep}
          />
        </BottomSheet>
      </>
    );
  }
);
