import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type ComboboxVariant = "default" | "bordered" | "filled" | "minimal";
export type ComboboxSize = "sm" | "md" | "lg";
export type ComboboxPlacement = "top" | "bottom" | "left" | "right" | "auto";
export type ComboboxAlign = "start" | "center" | "end";

export interface ComboboxOption<TValue extends string = string> {
  label: string;
  value: TValue;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  metadata?: Record<string, unknown>;
}

export type ComboboxStyleProps = Pick<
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

export interface ComboboxBaseProps<TValue extends string = string>
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    ComboboxStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Available options */
  options: ComboboxOption<TValue>[];

  /** Controlled search input text */
  inputValue?: string;
  /** Uncontrolled initial search input text */
  defaultInputValue?: string;
  /** Callback when search input text changes */
  onInputChange?: (inputValue: string) => void;

  /** Controlled dropdown visibility */
  open?: boolean;
  /** Uncontrolled initial dropdown visibility */
  defaultOpen?: boolean;
  /** Callback when dropdown visibility changes */
  onOpenChange?: (open: boolean) => void;

  /** Custom filter predicate, or `false` to disable local filtering (for async external search) */
  filterOption?:
    | false
    | ((option: ComboboxOption<TValue>, inputValue: string) => boolean);
  /** Highlight matching substring in option labels (default: true) */
  highlightMatch?: boolean;

  /** Custom option renderer */
  renderOption?: (
    option: ComboboxOption<TValue>,
    state: { isSelected: boolean; isHighlighted: boolean; inputValue: string }
  ) => ReactNode;
  /** Custom selected value renderer */
  renderValue?: (selected: ComboboxOption<TValue>[]) => ReactNode;

  /** Allow creating a new option from the search text */
  creatable?: boolean;
  /** Custom label or renderer for the create option row */
  createLabel?: string | ((inputValue: string) => ReactNode);
  /** Callback when the user chooses to create a new option */
  onCreateOption?: (inputValue: string) => void;

  /** Allow clicking the currently selected option in single mode to deselect */
  deselectable?: boolean;
  /** Show clear button when a selection or input text is present */
  clearable?: boolean;
  /** Show loading indicator in dropdown */
  loading?: boolean;
  /** Custom loading content */
  loadingContent?: ReactNode;
  /** Custom empty results message */
  emptyMessage?: ReactNode;

  /** Maximum dropdown list height */
  maxDropdownHeight?: CSSProperties["maxHeight"];
  /** Hides the dropdown scrollbar while keeping scroll functionality. Defaults to `false`. */
  hideScrollbar?: boolean;
  /** Maximum visible tags in multiple mode before "+N" overflow badge */
  maxVisibleTags?: number;
  /** Show leading search icon */
  showSearchIcon?: boolean;

  /** Visual variant */
  variant?: ComboboxVariant;
  /** Size preset */
  size?: ComboboxSize;
  /** Stretch to full container width */
  fullWidth?: boolean;

  /** Dropdown placement */
  placement?: ComboboxPlacement;
  /** Dropdown alignment */
  align?: ComboboxAlign;
  /** Distance in px between input and dropdown */
  offset?: number;

  /** Field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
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

  /** Gap between root elements */
  gap?: CSSProperties["gap"];
  /** Class name for input wrapper */
  controlClassName?: string;
  /** Class name for dropdown portal container */
  dropdownClassName?: string;
  /** Inline style for dropdown portal container */
  dropdownStyle?: CSSProperties;
}

export interface SingleComboboxProps<TValue extends string = string>
  extends ComboboxBaseProps<TValue> {
  multiple?: false;
  value?: TValue | null;
  defaultValue?: TValue | null;
  onChange?: (
    value: TValue | null,
    option: ComboboxOption<TValue> | null
  ) => void;
}

export interface MultipleComboboxProps<TValue extends string = string>
  extends ComboboxBaseProps<TValue> {
  multiple: true;
  value?: TValue[];
  defaultValue?: TValue[];
  onChange?: (
    values: TValue[],
    options: ComboboxOption<TValue>[]
  ) => void;
}

export type ComboboxProps<TValue extends string = string> =
  | SingleComboboxProps<TValue>
  | MultipleComboboxProps<TValue>;
