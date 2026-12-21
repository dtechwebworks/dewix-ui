import type { ThemeInput } from "../../theme/resolve.js";
import type { ChangeEvent, FieldsetHTMLAttributes } from "react";
import type { SelectionControlStyleProps } from "../../styles/styling.types.js";

export type RadioGroupOrientation = "vertical" | "horizontal";

export interface RadioGroupOption {
  /** Visible option label. */
  label: string;
  /** Option value submitted and passed to `onChange`. */
  value: string;
  /** Optional supporting description for this option. */
  description?: string;
  /** Disables this individual option. */
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<
      FieldsetHTMLAttributes<HTMLFieldSetElement>,
      "onChange" | "value" | "defaultValue" | "children" | "color"
    >,
    SelectionControlStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Selectable radio options rendered inside the `<fieldset>`. */
  options: RadioGroupOption[];
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial selected value. */
  defaultValue?: string;
  /** Callback invoked with the selected option's string value. */
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** Visible legend label for the radio group. */
  label?: string;
  /** Supporting description text for the group. */
  description?: string;
  /** Marks all radios in the group as required. */
  required?: boolean;
  /** Shared `name` attribute for the radio inputs. */
  name?: string;
  /** Layout orientation. Defaults to `"vertical"`. */
  orientation?: RadioGroupOrientation;
  /** Error message displayed below the group. */
  error?: string;
  /** Helper text displayed below the group when valid. */
  helperText?: string;
  /** Class name applied to the outer wrapper. */
  wrapperClassName?: string;
}
