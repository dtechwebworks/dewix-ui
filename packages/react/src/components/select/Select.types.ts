import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, ReactNode, SyntheticEvent } from "react";
import type { FieldStyleProps } from "../../styles/styling.types.js";

export type SelectVariant = "custom" | "native";

export type SelectAppearance = "outline" | "filled" | "soft" | "minimal";

export type SelectSize = "sm" | "md" | "lg";

export type SelectPlacement = "top" | "bottom" | "left" | "right" | "auto";

export type SelectAlign = "start" | "center" | "end";

export type SelectDropdownWidth = "trigger" | "auto" | number | string;

export interface SelectOption {
  /** Display text shown in the dropdown list. */
  label: string;
  /** Option value submitted and passed to `onChange`. */
  value: string;
  /** Optional supporting description shown under the option label. */
  description?: string;
  /** Optional leading icon rendered before the option label. */
  icon?: ReactNode;
  /** Optional trailing icon rendered after the option label (before checkmark). */
  trailingIcon?: ReactNode;
  /** Disables selection of this individual option. */
  disabled?: boolean;
}

export interface SelectOptionGroup {
  /** Group heading label. */
  label: string;
  /** Options belonging to this group. */
  options: SelectOption[];
}

export type SelectOptionItem = SelectOption | SelectOptionGroup;

export interface SelectOptionRenderState {
  selected: boolean;
  active: boolean;
  disabled: boolean;
}

export interface SelectBaseProps extends FieldStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Flat options or grouped option sections. */
  options: SelectOptionItem[];
  /** Visual appearance of the trigger (`outline`, `filled`, `soft`, `minimal`). Defaults to `"outline"`. */
  appearance?: SelectAppearance;
  /** Preferred dropdown placement (`top`, `bottom`, `left`, `right`, `auto`). Defaults to `"bottom"`. */
  placement?: SelectPlacement;
  /** Alignment along the cross axis (`start`, `center`, `end`). Defaults to `"start"`. */
  align?: SelectAlign;
  /** Dropdown panel width (`"trigger"`, `"auto"`, or a CSS length/pixel number). Defaults to `"trigger"`. */
  dropdownWidth?: SelectDropdownWidth;
  /** Controlled open state for the custom dropdown. */
  open?: boolean;
  /** Uncontrolled initial open state for the custom dropdown. */
  defaultOpen?: boolean;
  /** Callback invoked when dropdown open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Custom renderer for each option row. */
  renderOption?: (
    option: SelectOption,
    state: SelectOptionRenderState
  ) => ReactNode;
  /** Custom renderer for the selected trigger value. */
  renderValue?: (selected: SelectOption | SelectOption[] | null) => ReactNode;
  /** Visible label associated with the select control. */
  label?: string;
  /** Placeholder text when no option is selected. */
  placeholder?: string;
  /** Helper text displayed below the select when valid. */
  helperText?: string;
  /** External error message; sets `aria-invalid` and invalid border styling. */
  error?: string;
  /** Size scale matching Input (`sm`, `md`, `lg`). Defaults to `"md"`. */
  size?: SelectSize;
  /** Stretches the field and control to fill its container width. */
  fullWidth?: boolean;
  /** Marks the field as required. */
  required?: boolean;
  /** Disables interaction. */
  disabled?: boolean;
  /** Enables search input inside the custom dropdown. */
  searchable?: boolean;
  /** Shows a clear button when a selection is active. */
  clearable?: boolean;
  /** Shows a loading indicator and marks control busy. */
  loading?: boolean;
  /** Message displayed when no options match or options are empty. */
  emptyMessage?: string;
  /** Native form `name` attribute. */
  name?: string;
  /** Explicit element ID (falls back to `React.useId()`). */
  id?: string;
  /** Class name applied to the select trigger/element. */
  className?: string;
  /** Class name applied to the outer field wrapper. */
  wrapperClassName?: string;
  /** Inline style applied to the select trigger/element. */
  style?: CSSProperties;
  /** Accessible label when visible label is omitted. */
  "aria-label"?: string;
  /** Additional describedby IDs preserved alongside internal error/helper IDs. */
  "aria-describedby"?: string;
  /** Explicit invalid state override. */
  "aria-invalid"?: boolean | "true" | "false";
}

export interface SingleSelectProps extends SelectBaseProps {
  /** Rendering mode: `"custom"` (default) or `"native"` HTML `<select>`. */
  variant?: SelectVariant;
  multiple?: false;
  /** Controlled selected string value. */
  value?: string;
  /** Uncontrolled initial selected string value. */
  defaultValue?: string;
  /** Callback invoked with the selected option value. */
  onChange?: (value: string, event?: SyntheticEvent) => void;
}

export interface MultiSelectProps extends SelectBaseProps {
  /** Multi-select uses the custom dropdown variant. */
  variant?: "custom";
  multiple: true;
  /** Controlled selected string values. */
  value?: string[];
  /** Uncontrolled initial selected string values. */
  defaultValue?: string[];
  /** Callback invoked with the updated array of selected values. */
  onChange?: (value: string[], event?: SyntheticEvent) => void;
}

export type SelectProps = SingleSelectProps | MultiSelectProps;

export type SelectRef = HTMLSelectElement | HTMLButtonElement;

export function isOptionGroup(item: SelectOptionItem): item is SelectOptionGroup {
  return "options" in item && Array.isArray(item.options);
}
