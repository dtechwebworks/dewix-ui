import type { RatingSize } from "./Rating.types.js";

export const ratingRootClasses = [
  "dewix-rating",
  "inline-flex flex-col gap-1.5 select-none",
].join(" ");

export const ratingLabelClasses = [
  "dewix-rating-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
].join(" ");

export const ratingGroupClasses = [
  "dewix-rating-group",
  "inline-flex items-center outline-none rounded-[var(--dewix-radius-sm,0.25rem)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-2",
].join(" ");

export const ratingIconSizeClasses: Record<RatingSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

export const ratingNumericSizeClasses: Record<RatingSize, string> = {
  sm: "h-7 min-w-7 px-1.5 text-xs",
  md: "h-9 min-w-9 px-2 text-sm",
  lg: "h-11 min-w-11 px-2.5 text-base",
};

export const ratingHelperClasses = [
  "dewix-rating-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const ratingErrorClasses = [
  "dewix-rating-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
