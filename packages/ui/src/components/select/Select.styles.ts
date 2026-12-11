import type { SelectAppearance, SelectSize } from "./Select.types.js";

export const SELECT_WRAPPER_CLASSES = "flex flex-col gap-1.5 font-sans";

export const SELECT_LABEL_CLASSES =
  "text-dewix-sm font-medium text-text select-none";

export const SELECT_CONTROL_WRAPPER_CLASSES = "relative w-full";

export const SELECT_BASE_CLASSES =
  "w-full text-text transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface";

export const SELECT_APPEARANCE_CLASSES: Record<SelectAppearance, string> = {
  outline:
    "border border-[length:var(--dewix-border-width-thin)] border-border bg-background hover:border-text-muted",
  filled:
    "border border-[length:var(--dewix-border-width-thin)] border-transparent bg-surface hover:border-border",
  soft:
    "border border-[length:var(--dewix-border-width-thin)] border-transparent bg-[color-mix(in_srgb,var(--dewix-color-primary)_8%,var(--dewix-color-background))] hover:bg-[color-mix(in_srgb,var(--dewix-color-primary)_12%,var(--dewix-color-background))]",
  minimal:
    "border border-transparent bg-transparent hover:bg-surface"
};

export const SELECT_TRIGGER_CLASSES =
  "flex items-center justify-between gap-2 text-left";

export const SELECT_NATIVE_CLASSES = "appearance-none";

export const SELECT_VALID_STATE_CLASSES = "focus-visible:ring-primary";

export const SELECT_OPEN_STATE_CLASSES =
  "border-primary ring-2 ring-primary/20";

export const SELECT_INVALID_STATE_CLASSES =
  "border-danger focus-visible:ring-danger";

export const SELECT_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "min-h-8 pl-dewix-sm pr-2.5 py-1 text-dewix-xs rounded-dewix-sm",
  md: "min-h-10 pl-dewix-md pr-3 py-1.5 text-dewix-sm rounded-dewix-md",
  lg: "min-h-12 pl-dewix-lg pr-3.5 py-2 text-dewix-md rounded-dewix-lg"
};

export const SELECT_NATIVE_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "h-8 pl-dewix-sm pr-8 text-dewix-xs rounded-dewix-sm",
  md: "h-10 pl-dewix-md pr-9 text-dewix-sm rounded-dewix-md",
  lg: "h-12 pl-dewix-lg pr-10 text-dewix-md rounded-dewix-lg"
};

export const SELECT_ICON_CLASSES =
  "pointer-events-none h-4 w-4 shrink-0 text-text-muted transition-transform duration-150";

export const SELECT_NATIVE_ICON_CLASSES =
  "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted";

export const SELECT_DROPDOWN_CLASSES =
  "z-[var(--dewix-z-popover,1400)] rounded-dewix-md border border-[length:var(--dewix-border-width-thin)] border-border bg-background text-text shadow-dewix-md overflow-hidden";

export const SELECT_SEARCH_WRAPPER_CLASSES =
  "p-2 border-b border-[length:var(--dewix-border-width-thin)] border-border";

export const SELECT_SEARCH_INPUT_CLASSES =
  "w-full h-8 px-2.5 text-dewix-xs rounded-dewix-sm border border-[length:var(--dewix-border-width-thin)] border-border bg-background text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const SELECT_LISTBOX_CLASSES = "max-h-60 overflow-y-auto p-1";

export const SELECT_GROUP_LABEL_CLASSES =
  "px-2.5 py-1 text-dewix-xs font-semibold text-text-muted select-none";

export const SELECT_OPTION_CLASSES =
  "flex items-center justify-between gap-2 w-full px-2.5 py-1.5 text-dewix-sm text-text rounded-dewix-sm cursor-pointer select-none transition-colors duration-100";

export const SELECT_OPTION_CONTENT_CLASSES =
  "flex items-start gap-2 min-w-0 flex-1";

export const SELECT_OPTION_DESCRIPTION_CLASSES =
  "text-dewix-xs text-text-muted leading-4";

export const SELECT_OPTION_ACTIVE_CLASSES = "bg-surface";

export const SELECT_OPTION_SELECTED_CLASSES = "font-medium bg-surface";

export const SELECT_OPTION_DISABLED_CLASSES =
  "opacity-50 cursor-not-allowed pointer-events-none";

export const SELECT_TAG_CLASSES =
  "inline-flex items-center gap-1 px-1.5 py-0.5 text-dewix-xs rounded-dewix-sm bg-surface text-text border border-[length:var(--dewix-border-width-thin)] border-border";

export const SELECT_CLEAR_BUTTON_CLASSES =
  "inline-flex items-center justify-center h-4 w-4 rounded-full text-text-muted hover:text-text hover:bg-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary";

export const SELECT_EMPTY_CLASSES =
  "px-3 py-4 text-center text-dewix-xs text-text-muted";

export const SELECT_FEEDBACK_SLOT_CLASSES = "min-h-5 text-dewix-xs";

export const SELECT_HELPER_CLASSES = "text-text-muted";

export const SELECT_ERROR_CLASSES = "text-danger font-medium";
