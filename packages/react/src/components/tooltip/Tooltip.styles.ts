import type { TooltipSize, TooltipVariant } from "./Tooltip.types.js";

export const TOOLTIP_BASE_CLASSES =
  "z-[var(--dewix-z-popover,1400)] font-sans font-normal rounded-dewix-md shadow-dewix-md break-words";

export const TOOLTIP_VARIANT_CLASSES: Record<TooltipVariant, string> = {
  dark: "bg-[var(--dewix-tooltip-dark-bg,#0f172b)] text-[var(--dewix-tooltip-dark-fg,#ffffff)]",
  light:
    "bg-[var(--dewix-tooltip-light-bg,#ffffff)] text-[var(--dewix-tooltip-light-fg,#0f172b)] border border-[length:var(--dewix-border-width-thin)] border-border",
  auto: "bg-surface text-text border border-[length:var(--dewix-border-width-thin)] border-border"
};

export const TOOLTIP_SIZE_CLASSES: Record<TooltipSize, string> = {
  sm: "px-2 py-1 text-dewix-xs leading-4",
  md: "px-2.5 py-1.5 text-dewix-xs leading-5",
  lg: "px-3 py-2 text-dewix-sm leading-5"
};
