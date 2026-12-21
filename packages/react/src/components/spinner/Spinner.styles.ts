import type { SpinnerLabelPosition, SpinnerSize } from "./Spinner.types.js";

export const SPINNER_ROOT_CLASSES =
  "inline-flex items-center justify-center font-sans text-text select-none";

export const SPINNER_LABEL_POSITION_CLASSES: Record<
  SpinnerLabelPosition,
  string
> = {
  top: "flex-col-reverse",
  bottom: "flex-col",
  left: "flex-row-reverse",
  right: "flex-row"
};

export const SPINNER_SIZE_PX: Record<
  SpinnerSize,
  { px: number; thickness: number; dot: number }
> = {
  xs: { px: 14, thickness: 2, dot: 4 },
  sm: { px: 18, thickness: 2, dot: 5 },
  md: { px: 24, thickness: 3, dot: 6 },
  lg: { px: 36, thickness: 3.5, dot: 8 },
  xl: { px: 48, thickness: 4, dot: 10 }
};

export const SPINNER_LABEL_CLASSES =
  "text-dewix-sm font-medium text-text-muted";

export const SPINNER_OVERLAY_BASE_CLASSES =
  "inset-0 z-[var(--dewix-z-overlay,1200)] flex";
