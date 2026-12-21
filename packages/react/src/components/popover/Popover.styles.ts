import type { PopoverSize, PopoverVariant } from "./Popover.types.js";

export const POPOVER_BASE_CLASSES =
  "z-[var(--dewix-z-popover,1400)] font-sans text-text bg-background focus-visible:outline-none";

export const POPOVER_VARIANT_CLASSES: Record<PopoverVariant, string> = {
  default:
    "border border-[length:var(--dewix-border-width-thin)] border-border shadow-dewix-md",
  bordered:
    "border-[length:var(--dewix-border-width-medium)] border-border shadow-dewix-sm",
  elevated:
    "border border-[length:var(--dewix-border-width-thin)] border-border shadow-dewix-lg"
};

export const POPOVER_SIZE_CLASSES: Record<PopoverSize, string> = {
  sm: "p-2.5 text-dewix-xs rounded-dewix-sm",
  md: "p-4 text-dewix-sm rounded-dewix-md",
  lg: "p-5 text-dewix-md rounded-dewix-lg"
};
