import { withTheme } from "../../theme/withTheme.js";
import { TimePicker as TimePickerBase } from "./TimePicker.js";
export const TimePicker = withTheme(TimePickerBase, "TimePicker");
export type {
  TimePickerAlign,
  TimePickerFormat,
  TimePickerPlacement,
  TimePickerProps,
  TimePickerSize,
  TimePickerStyleProps,
  TimePickerVariant,
} from "./TimePicker.types.js";
