import type { InputSize } from "./Input.types.js";

export const INPUT_WRAPPER_CLASSES = "flex flex-col gap-1.5 font-sans";

export const INPUT_LABEL_CLASSES =
  "text-dewix-sm font-medium text-text select-none";

export const INPUT_BASE_CLASSES =
  "w-full border border-[length:var(--dewix-border-width-thin)] bg-background text-text placeholder:text-text-muted transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface read-only:bg-surface";

export const INPUT_VALID_STATE_CLASSES =
  "border-border focus-visible:ring-primary";

export const INPUT_INVALID_STATE_CLASSES =
  "border-danger focus-visible:ring-danger";

export const INPUT_SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-8 px-dewix-sm text-dewix-xs rounded-dewix-sm",
  md: "h-10 px-dewix-md text-dewix-sm rounded-dewix-md",
  lg: "h-12 px-dewix-lg text-dewix-md rounded-dewix-lg"
};

export const INPUT_FEEDBACK_SLOT_CLASSES = "min-h-5 text-dewix-xs";

export const INPUT_HELPER_CLASSES = "text-text-muted";

export const INPUT_ERROR_CLASSES = "text-danger font-medium";
