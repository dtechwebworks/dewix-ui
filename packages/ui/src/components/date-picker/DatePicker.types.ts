import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export type DatePickerMode = "single" | "range" | "multiple";
export type DatePickerVariant = "default" | "bordered" | "filled" | "minimal";
export type DatePickerSize = "sm" | "md" | "lg";
export type DatePickerPlacement = "top" | "bottom" | "left" | "right" | "auto";
export type DatePickerAlign = "start" | "center" | "end";
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type DatePickerStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface DatePickerRenderDayContext {
  date: Date;
  isSelected: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
  isToday: boolean;
  isOutsideMonth: boolean;
  isDisabled: boolean;
  isHighlighted: boolean;
}

export interface DatePickerRenderHeaderContext {
  monthDate: Date;
  monthIndex: number;
  locale?: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
}

export interface DatePickerBaseProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    DatePickerStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visual variant for the trigger input */
  variant?: DatePickerVariant;
  /** Size preset */
  size?: DatePickerSize;
  /** Stretch trigger to full container width */
  fullWidth?: boolean;
  /** Field label */
  label?: ReactNode;
  /** Helper text below input */
  helperText?: ReactNode;
  /** Error message or boolean invalid state */
  error?: boolean | ReactNode;
  /** Placeholder text when no date is selected */
  placeholder?: string;
  /** Form field name (renders hidden input(s) when provided) */
  name?: string;
  /** Required indicator and aria-required */
  required?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state (prevents selection changes) */
  readOnly?: boolean;
  /** Show clear button when a value is selected */
  clearable?: boolean;
  /** Allow typing a date manually into the input (single mode) */
  allowManualInput?: boolean;

  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;

  /** Render calendar inline without input trigger or portal */
  inline?: boolean;
  /** Popover placement relative to trigger */
  placement?: DatePickerPlacement;
  /** Popover alignment relative to trigger */
  align?: DatePickerAlign;
  /** Gap between trigger and calendar popover */
  offset?: number;
  /** Close calendar automatically on selection (default: true for single, false for multiple, on end for range) */
  closeOnSelect?: boolean;

  /** Number of months to display side-by-side */
  numberOfMonths?: number;
  /** Controlled or initial visible month */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;

  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date */
  maxDate?: Date;
  /** Specific dates to disable */
  disabledDates?: Date[];
  /** Date ranges to disable */
  disabledRanges?: DateRange[];
  /** Custom predicate to disable dates */
  isDateDisabled?: (date: Date) => boolean;
  /** Dates to visually highlight */
  highlightedDates?: Date[];

  /** First day of week (0 = Sunday, 1 = Monday, etc.) */
  firstDayOfWeek?: DayOfWeek;
  /** Show leading/trailing days from adjacent months */
  showOutsideDays?: boolean;
  /** Show ISO week numbers column */
  showWeekNumbers?: boolean;
  /** Show Today shortcut button in footer */
  showTodayButton?: boolean;
  /** Show month and year dropdown selectors in header */
  showMonthYearPickers?: boolean;

  /** BCP 47 locale tag for formatting and weekday names */
  locale?: string;
  /** Intl.DateTimeFormatOptions for formatting the trigger display */
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Custom formatter for trigger display */
  formatDate?: (date: Date) => string;

  /** Custom day cell renderer */
  renderDay?: (ctx: DatePickerRenderDayContext) => ReactNode;
  /** Custom calendar header renderer */
  renderHeader?: (ctx: DatePickerRenderHeaderContext) => ReactNode;

  /** Custom className for the trigger element */
  triggerClassName?: string;
  /** Custom className for the calendar popover/container */
  calendarClassName?: string;
  /** Inline style for the calendar popover/container */
  calendarStyle?: CSSProperties;
}

export interface SingleDatePickerProps extends DatePickerBaseProps {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
}

export interface RangeDatePickerProps extends DatePickerBaseProps {
  mode: "range";
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (range: DateRange | null) => void;
}

export interface MultipleDatePickerProps extends DatePickerBaseProps {
  mode: "multiple";
  value?: Date[];
  defaultValue?: Date[];
  onChange?: (dates: Date[]) => void;
}

export type DatePickerProps =
  | SingleDatePickerProps
  | RangeDatePickerProps
  | MultipleDatePickerProps;
