import type { ThemeInput } from "../../theme/resolve.js";
import type { InputHTMLAttributes } from "react";
import type { FieldStyleProps } from "../../styles/styling.types.js";

export type InputType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "tel"
  | "search"
  | "url";

export type InputSize = "sm" | "md" | "lg";

export type ValidationRule<T> = T | { value: T; message?: string };

export interface InputValidationRules {
  /** Require a non-empty value (`true` or custom error message). */
  required?: boolean | string;
  /** RegExp pattern or `{ value, message }` object. */
  pattern?: ValidationRule<RegExp>;
  /** Fallback error message when `pattern` is passed as a bare RegExp. */
  message?: string;
  /** Minimum character length. */
  minLength?: ValidationRule<number>;
  /** Maximum character length. */
  maxLength?: ValidationRule<number>;
  /** Minimum numeric value (for numeric inputs). */
  min?: ValidationRule<number>;
  /** Maximum numeric value (for numeric inputs). */
  max?: ValidationRule<number>;
  /** Custom validator: return `true` when valid, or `false` / an error string when invalid. */
  validate?: (value: string) => boolean | string | undefined | null;
}

export interface InputProps
  extends Omit<
      InputHTMLAttributes<HTMLInputElement>,
      "size" | "type" | "color" | "width" | "height"
    >,
    FieldStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Supported HTML input type. Defaults to `"text"`. */
  type?: InputType;
  /** Size scale of the input. Defaults to `"md"`. */
  size?: InputSize;
  /** Visible label associated with the input element. */
  label?: string;
  /** Helper text displayed below the input when valid. */
  helperText?: string;
  /** External error message supplied by parent; takes precedence over internal validation. */
  error?: string;
  /** Stretches the field and input to fill its container width. */
  fullWidth?: boolean;
  /** Built-in validation rules evaluated on blur and on change after touched. */
  validation?: InputValidationRules;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
  /** Called only when the resolved validation error message changes. */
  onValidationChange?: (error: string | undefined) => void;
}
