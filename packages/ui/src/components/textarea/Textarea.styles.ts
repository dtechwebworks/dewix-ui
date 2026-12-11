import type { TextareaResize, TextareaSize } from "./Textarea.types.js";

export const TEXTAREA_WRAPPER_CLASSES = "flex flex-col gap-1.5 font-sans";

export const TEXTAREA_LABEL_CLASSES =
  "text-dewix-sm font-medium text-text select-none";

export const TEXTAREA_BASE_CLASSES =
  "w-full border border-[length:var(--dewix-border-width-thin)] bg-background text-text placeholder:text-text-muted transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface read-only:bg-surface";

export const TEXTAREA_VALID_STATE_CLASSES =
  "border-border focus-visible:ring-primary";

export const TEXTAREA_INVALID_STATE_CLASSES =
  "border-danger focus-visible:ring-danger";

export const TEXTAREA_SIZE_CLASSES: Record<TextareaSize, string> = {
  sm: "px-dewix-sm py-1.5 text-dewix-xs rounded-dewix-sm",
  md: "px-dewix-md py-2 text-dewix-sm rounded-dewix-md",
  lg: "px-dewix-lg py-2.5 text-dewix-md rounded-dewix-lg"
};

export const TEXTAREA_RESIZE_CLASSES: Record<TextareaResize, string> = {
  none: "resize-none",
  vertical: "resize-y",
  horizontal: "resize-x",
  both: "resize"
};

export const TEXTAREA_FEEDBACK_ROW_CLASSES =
  "min-h-5 flex items-start justify-between gap-2 text-dewix-xs";

export const TEXTAREA_HELPER_CLASSES = "text-text-muted";

export const TEXTAREA_ERROR_CLASSES = "text-danger font-medium";

export const TEXTAREA_COUNT_CLASSES = "text-text-muted tabular-nums shrink-0";
