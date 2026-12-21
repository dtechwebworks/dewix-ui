import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type OTPInputType = "number" | "text" | "alphanumeric";
export type OTPInputSize = "sm" | "md" | "lg";
export type OTPInputVariant = "outline" | "filled" | "underlined";
export type OTPInputAlign = "start" | "center" | "end";

export type OTPInputStyleProps = Pick<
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
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface OTPInputProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    OTPInputStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Number of OTP character inputs (default: 6) */
  length?: number;
  /** Controlled OTP string value */
  value?: string;
  /** Uncontrolled initial OTP string value */
  defaultValue?: string;
  /** Callback when OTP string changes */
  onChange?: (value: string) => void;
  /** Callback when all `length` positions are filled */
  onComplete?: (value: string) => void;

  /** Allowed character type (default: "number") */
  type?: OTPInputType;
  /** Mask characters as password dots */
  mask?: boolean;
  /** Placeholder shown in empty cells */
  placeholder?: string;

  /** Disabled state */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Focus first cell on mount */
  autoFocus?: boolean;
  /** Required state */
  required?: boolean;
  /** Form field name (renders hidden input) */
  name?: string;

  /** Visible field label */
  label?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Helper text */
  helperText?: ReactNode;

  /** Size preset */
  size?: OTPInputSize;
  /** Visual variant */
  variant?: OTPInputVariant;
  /** Gap between OTP cells */
  gap?: CSSProperties["gap"];
  /** Horizontal alignment of the OTP input group */
  align?: OTPInputAlign;
  /** Custom className for each input cell */
  inputClassName?: string;
}
