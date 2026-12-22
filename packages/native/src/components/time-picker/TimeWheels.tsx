import { pad2 } from "../../utils/date";
import { WheelPicker, WheelPickerGroup } from "../wheel-picker/WheelPicker";

export interface TimeValue {
  /** 0–23, whatever the display format. */
  hour: number;
  minute: number;
}

const option = (n: number, label = pad2(n)) => ({ value: String(n), label });

export function roundToStep(time: TimeValue, step: number): TimeValue {
  return {
    hour: time.hour,
    minute: Math.min(60 - step, Math.round(time.minute / step) * step),
  };
}

export function formatTime({ hour, minute }: TimeValue, use12Hour: boolean) {
  return use12Hour
    ? `${hour % 12 || 12}:${pad2(minute)} ${hour < 12 ? "AM" : "PM"}`
    : `${pad2(hour)}:${pad2(minute)}`;
}

export function TimeWheels({
  value,
  onChange,
  use12Hour,
  minuteStep,
}: {
  value: TimeValue;
  onChange: (t: TimeValue) => void;
  use12Hour: boolean;
  minuteStep: number;
}) {
  const pm = value.hour >= 12;
  return (
    <WheelPickerGroup>
      <WheelPicker
        accessibilityLabel="Hour"
        options={
          use12Hour
            ? Array.from({ length: 12 }, (_, i) => option(i + 1, String(i + 1)))
            : Array.from({ length: 24 }, (_, i) => option(i))
        }
        value={String(use12Hour ? value.hour % 12 || 12 : value.hour)}
        onValueChange={(h) =>
          onChange({
            ...value,
            hour: use12Hour ? (Number(h) % 12) + (pm ? 12 : 0) : Number(h),
          })
        }
      />
      <WheelPicker
        accessibilityLabel="Minute"
        options={Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) =>
          option(i * minuteStep)
        )}
        value={String(value.minute)}
        onValueChange={(m) => onChange({ ...value, minute: Number(m) })}
      />
      {use12Hour ? (
        <WheelPicker
          accessibilityLabel="AM or PM"
          options={[
            { value: "am", label: "AM" },
            { value: "pm", label: "PM" },
          ]}
          value={pm ? "pm" : "am"}
          onValueChange={(p) =>
            onChange({
              ...value,
              hour: (value.hour % 12) + (p === "pm" ? 12 : 0),
            })
          }
        />
      ) : null}
    </WheelPickerGroup>
  );
}
