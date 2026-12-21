import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type NumberInputVariant = "default" | "bordered" | "filled" | "minimal";
export type NumberInputSize = "sm" | "md" | "lg";
export type NumberInputControlsPlacement =
  | "stacked"
  | "sides"
  | "left"
  | "right"
  | "none";

export type NumberInputStyleProps = Pick<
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

export interface NumberInputProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue" | "prefix"
    >,
    NumberInputStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled numeric value (`null` when empty) */
  value?: number | null;
  /** Uncontrolled initial numeric value */
  defaultValue?: number | null;
  /** Callback when numeric value changes (`number | null`) */
  onChange?: (value: number | null) => void;
  /** Alias for `onChange` */
  onValueChange?: (value: number | null) => void;

  /** Minimum allowed value */
  min?: number;
  /** Maximum allowed value */
  max?: number;
  /** Step increment/decrement amount (default: 1) */
  step?: number;
  /** Larger step used for PageUp/PageDown (default: step * 10) */
  largeStep?: number;
  /** Fixed decimal precision */
  precision?: number;

  /** Clamp out-of-range values to [min, max] on blur/Enter (default: true) */
  clampOnBlur?: boolean;
  /** Wrap around between min and max when stepping past bounds (default: false) */
  wrap?: boolean;
  /** Format displayed value with thousand separators */
  thousandSeparator?: boolean | string;
  /** Allow negative values when min is not >= 0 (default: true) */
  allowNegative?: boolean;

  /** Stepper controls layout (default: "stacked") */
  controlsPlacement?: NumberInputControlsPlacement;
  /** Show increment/decrement buttons (default: true) */
  showControls?: boolean;
  /** Enable press-and-hold repeat on stepper buttons (default: true) */
  holdToRepeat?: boolean;
  /** Custom increment icon */
  incrementIcon?: ReactNode;
  /** Custom decrement icon */
  decrementIcon?: ReactNode;

  /** Leading prefix inside the input box (e.g. "$") */
  prefix?: ReactNode;
  /** Trailing suffix inside the input box */
  suffix?: ReactNode;
  /** Unit label displayed beside the value (e.g. "kg", "px") */
  unit?: ReactNode;
  /** Compact padding mode */
  compact?: boolean;

  /** Visual variant */
  variant?: NumberInputVariant;
  /** Size preset */
  size?: NumberInputSize;
  /** Stretch to full container width */
  fullWidth?: boolean;

  /** Field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Explicit invalid state */
  invalid?: boolean;
  /** Input placeholder */
  placeholder?: string;
  /** Form field name */
  name?: string;
  /** Required state */
  required?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;

  /** Gap between root sections */
  gap?: CSSProperties["gap"];
  /** Class name for input wrapper */
  controlClassName?: string;
}
