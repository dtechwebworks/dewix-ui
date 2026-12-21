import type { ThemeInput } from "../../theme/resolve.js";
import type { ChangeEvent, CSSProperties } from "react";
import type { SelectionControlStyleProps } from "../../styles/styling.types.js";

export type ChoiceType = "checkbox" | "radio";

interface ChoiceBaseProps extends SelectionControlStyleProps {
  /** Theme for this component: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visible label for the control. */
  label?: string;
  /** Supporting description text associated with the control. */
  description?: string;
  /** Disables the control. */
  disabled?: boolean;
  /** Marks the control as required. */
  required?: boolean;
  /** Native `name` attribute. */
  name?: string;
  /** Native `value` attribute. */
  value?: string;
  /** Explicit element ID (falls back to `React.useId()`). */
  id?: string;
  /** Class name applied to the native `<input>` element. */
  className?: string;
  /** Class name applied to the outer wrapper. */
  wrapperClassName?: string;
  /** Inline style applied to the outer wrapper. */
  style?: CSSProperties;
  /** Accessible label when visible label is omitted. */
  "aria-label"?: string;
  /** Additional describedby IDs preserved alongside internal description/error/helper IDs. */
  "aria-describedby"?: string;
}

export interface CheckboxChoiceProps extends ChoiceBaseProps {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  indeterminate?: boolean;
  error?: string;
  helperText?: string;
}

export interface RadioChoiceProps extends ChoiceBaseProps {
  type: "radio";
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
}

export type ChoiceProps = CheckboxChoiceProps | RadioChoiceProps;
