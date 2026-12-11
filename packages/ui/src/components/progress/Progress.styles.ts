import type { ProgressPopupPosition, ProgressSize } from "./Progress.types.js";

export const PROGRESS_ROOT_CLASSES =
  "flex flex-col font-sans text-text w-full";

export const PROGRESS_CARD_SURFACE_CLASSES =
  "rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] border-border bg-background p-4 shadow-dewix-sm";

export const PROGRESS_POPUP_SURFACE_CLASSES =
  "rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] border-border bg-background p-3.5 shadow-dewix-lg max-w-sm";

export const PROGRESS_POPUP_POSITION_CLASSES: Record<
  ProgressPopupPosition,
  string
> = {
  top: "mx-auto",
  bottom: "mx-auto",
  "top-left": "mr-auto",
  "top-right": "ml-auto",
  "bottom-left": "mr-auto",
  "bottom-right": "ml-auto"
};

export const PROGRESS_DASHBOARD_SURFACE_CLASSES =
  "rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] border-border bg-surface p-4";

export const PROGRESS_INLINE_ROOT_CLASSES =
  "inline-flex flex-row items-center gap-3 w-auto max-w-full";

export const PROGRESS_LABEL_ROW_CLASSES =
  "flex items-center justify-between gap-2 text-dewix-sm font-medium text-text";

export const PROGRESS_TITLE_CLASSES =
  "text-dewix-sm font-semibold text-text leading-5";

export const PROGRESS_DESCRIPTION_CLASSES =
  "text-dewix-xs text-text-muted leading-4";

export const PROGRESS_VALUE_TEXT_CLASSES =
  "text-dewix-xs font-medium text-text-muted tabular-nums shrink-0";

export const PROGRESS_LINEAR_TRACK_BASE_CLASSES =
  "relative w-full overflow-hidden bg-surface border border-[length:var(--dewix-border-width-thin)] border-border/60";

export const PROGRESS_LINEAR_SIZE_HEIGHT_PX: Record<ProgressSize, number> = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16
};

export const PROGRESS_CIRCULAR_SIZE_PX: Record<
  ProgressSize,
  { diameter: number; thickness: number }
> = {
  xs: { diameter: 24, thickness: 3 },
  sm: { diameter: 36, thickness: 4 },
  md: { diameter: 48, thickness: 5 },
  lg: { diameter: 64, thickness: 6 },
  xl: { diameter: 88, thickness: 8 }
};

export const PROGRESS_DISABLED_CLASSES = "opacity-50 pointer-events-none";
