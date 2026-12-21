import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type AutocompleteVariant = "default" | "bordered" | "filled" | "minimal";
export type AutocompleteSize = "sm" | "md" | "lg";
export type AutocompleteMatchMode = "contains" | "startsWith" | "none";
export type AutocompletePlacement = "top" | "bottom" | "left" | "right" | "auto";
export type AutocompleteAlign = "start" | "center" | "end";

export interface AutocompleteSuggestionItem {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  metadata?: Record<string, unknown>;
}

export type AutocompleteSuggestion = string | AutocompleteSuggestionItem;

export type AutocompleteStyleProps = Pick<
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

export interface AutocompleteProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    AutocompleteStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Available suggestions (strings or structured items) */
  suggestions: AutocompleteSuggestion[];
  /** Optional recent suggestions shown when input is empty */
  recentSuggestions?: AutocompleteSuggestion[];

  /** Controlled selected/text value */
  value?: string;
  /** Uncontrolled initial value */
  defaultValue?: string;
  /** Callback when value changes (via typing in free-text mode or selecting a suggestion) */
  onChange?: (
    value: string,
    suggestion?: AutocompleteSuggestionItem | null
  ) => void;

  /** Controlled input text */
  inputValue?: string;
  /** Uncontrolled initial input text */
  defaultInputValue?: string;
  /** Callback when input text changes */
  onInputChange?: (inputValue: string) => void;

  /** Controlled dropdown visibility */
  open?: boolean;
  /** Uncontrolled initial dropdown visibility */
  defaultOpen?: boolean;
  /** Callback when dropdown visibility changes */
  onOpenChange?: (open: boolean) => void;

  /** Built-in matching strategy ("none" skips local filtering for async external results) */
  matchMode?: AutocompleteMatchMode;
  /** Custom filter callback */
  filterSuggestion?: (
    suggestion: AutocompleteSuggestionItem,
    inputValue: string
  ) => boolean;
  /** Highlight matching substring in suggestion labels (default: true) */
  highlightMatch?: boolean;
  /** Custom suggestion renderer */
  renderSuggestion?: (
    suggestion: AutocompleteSuggestionItem,
    state: { isSelected: boolean; isHighlighted: boolean; inputValue: string }
  ) => ReactNode;
  /** Format selected suggestion into displayed text */
  formatValue?: (suggestion: AutocompleteSuggestionItem) => string;

  /** Minimum input length before displaying suggestions (default: 0) */
  minLength?: number;
  /** Maximum number of visible suggestions */
  maxSuggestions?: number;

  /** Restrict value to provided suggestions only (default: false — free text allowed) */
  restrictToSuggestions?: boolean;
  /** Select active suggestion when pressing Enter (default: true) */
  selectOnEnter?: boolean;
  /** Select active suggestion on blur when open (default: false) */
  selectOnBlur?: boolean;
  /** Accept active suggestion on Tab when open (default: false) */
  acceptOnTab?: boolean;

  /** Show clear button (default: true) */
  clearable?: boolean;
  /** Show loading indicator in dropdown */
  loading?: boolean;
  /** Custom loading content */
  loadingContent?: ReactNode;
  /** Custom empty message */
  emptyMessage?: ReactNode;

  /** Maximum dropdown height */
  maxDropdownHeight?: CSSProperties["maxHeight"];
  /** Hide dropdown scrollbar while keeping scroll behavior */
  hideScrollbar?: boolean;
  /** Show leading search icon (default: true) */
  showSearchIcon?: boolean;

  /** Visual variant */
  variant?: AutocompleteVariant;
  /** Size preset */
  size?: AutocompleteSize;
  /** Stretch to full container width */
  fullWidth?: boolean;

  /** Dropdown placement */
  placement?: AutocompletePlacement;
  /** Dropdown alignment */
  align?: AutocompleteAlign;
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
