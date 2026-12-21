import type { SliderSize, SliderVariant } from "./Slider.types.js";

export const sliderRootClasses = [
  "dewix-slider",
  "inline-flex flex-col gap-2 select-none",
].join(" ");

export const sliderLabelClasses = [
  "dewix-slider-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
].join(" ");

export const sliderTrackBaseClasses = [
  "dewix-slider-track",
  "relative rounded-full touch-none",
].join(" ");

export const sliderTrackVariantClasses: Record<SliderVariant, string> = {
  default: "bg-[color:var(--dewix-color-surface,#e5e7eb)]",
  filled: "bg-[color:var(--dewix-color-surface,#e5e7eb)]",
  outlined:
    "bg-transparent border border-[color:var(--dewix-color-border,#d1d5db)]",
  soft: "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_15%,transparent)]",
};

export const sliderTrackSizeHorizontal: Record<SliderSize, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2",
};

export const sliderTrackSizeVertical: Record<SliderSize, string> = {
  sm: "w-1",
  md: "w-1.5",
  lg: "w-2",
};

export const sliderThumbBaseClasses = [
  "dewix-slider-thumb",
  "absolute rounded-full shadow-sm",
  "border-2 border-[color:var(--dewix-color-primary,#2563eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "transition-transform duration-100",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-2",
].join(" ");

export const sliderThumbSizeClasses: Record<SliderSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export const sliderTooltipClasses = [
  "dewix-slider-tooltip",
  "pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2",
  "whitespace-nowrap rounded-[var(--dewix-radius-sm,0.25rem)]",
  "bg-[color:var(--dewix-color-text,#111827)] px-1.5 py-0.5",
  "text-[11px] font-medium text-[color:var(--dewix-color-background,#ffffff)] shadow",
].join(" ");

export const sliderHelperClasses = [
  "dewix-slider-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const sliderErrorClasses = [
  "dewix-slider-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
