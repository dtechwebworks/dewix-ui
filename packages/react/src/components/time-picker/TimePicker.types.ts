import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type TimePickerFormat = "12h" | "24h";
export type TimePickerVariant = "default" | "bordered" | "filled" | "minimal";
export type TimePickerSize = "sm" | "md" | "lg";
export type TimePickerPlacement = "top" | "bottom" | "left" | "right" | "auto";
export type TimePickerAlign = "start" | "center" | "end";

export type TimePickerStyleProps = Pick<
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

export interface TimePickerProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    TimePickerStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled normalized time string ("HH:mm" or "HH:mm:ss") */
  value?: string | null;
  /** Uncontrolled initial time string */
  defaultValue?: string | null;
  /** Callback invoked with normalized 24h time string ("HH:mm" or "HH:mm:ss") or null */
  onChange?: (value: string | null) => void;

  /** Display format: 12-hour with AM/PM or 24-hour */
  format?: TimePickerFormat;
  /** Show seconds column and include seconds in output */
  showSeconds?: boolean;
  /** Custom formatter for trigger display */
  formatDisplay?: (normalizedValue: string) => string;

  /** Step interval for hours (1-24 or 1-12) */
  hourStep?: number;
  /** Step interval for minutes (1-60) */
  minuteStep?: number;
  /** Step interval for seconds (1-60) */
  secondStep?: number;

  /** Visual variant for trigger */
  variant?: TimePickerVariant;
  /** Size preset */
  size?: TimePickerSize;
  /** Stretch trigger to full container width */
  fullWidth?: boolean;

  /** Field label */
  label?: ReactNode;
  /** Helper text below trigger */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Placeholder when no time is selected */
  placeholder?: string;
  /** Form field name (renders hidden input) */
  name?: string;
  /** Required indicator and aria-required */
  required?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Show clear button when a value is selected */
  clearable?: boolean;
  /** Show "Now" shortcut button in footer */
  showNowButton?: boolean;

  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;

  /** Render picker inline without input trigger or portal */
  inline?: boolean;
  /** Popover placement relative to trigger */
  placement?: TimePickerPlacement;
  /** Popover alignment relative to trigger */
  align?: TimePickerAlign;
  /** Distance in px between trigger and popover */
  offset?: number;

  /** Custom className for trigger element */
  triggerClassName?: string;
  /** Gap between label, trigger, and helper text */
  gap?: CSSProperties["gap"];
  /** Custom className for popup/inline panel */
  popupClassName?: string;
  /** Inline style for popup/inline panel */
  popupStyle?: CSSProperties;
}
