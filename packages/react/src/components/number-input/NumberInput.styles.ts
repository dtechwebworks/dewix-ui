import type {
  NumberInputSize,
  NumberInputVariant,
} from "./NumberInput.types.js";

export const numberInputRootClasses = [
  "dewix-numberinput",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const numberInputLabelClasses = [
  "dewix-numberinput-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const numberInputWrapperBaseClasses = [
  "dewix-numberinput-wrapper",
  "relative flex items-stretch overflow-hidden",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150",
  "focus-within:ring-2 focus-within:ring-[var(--dewix-color-primary,#2563eb)] focus-within:ring-offset-1",
].join(" ");

export const numberInputVariantClasses: Record<NumberInputVariant, string> = {
  default: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border border-[color:var(--dewix-color-border,#d1d5db)]",
    "hover:border-[color:var(--dewix-color-text-muted,#6b7280)]",
  ].join(" "),
  bordered: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border-2 border-[color:var(--dewix-color-border,#d1d5db)]",
    "hover:border-[color:var(--dewix-color-primary,#2563eb)]",
  ].join(" "),
  filled: [
    "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
    "border border-transparent",
    "hover:bg-[color:var(--dewix-color-surface-hover,#e5e7eb)]",
  ].join(" "),
  minimal: [
    "bg-transparent",
    "border border-transparent border-b-[color:var(--dewix-color-border,#d1d5db)]",
    "rounded-none",
    "hover:border-b-[color:var(--dewix-color-text,#111827)]",
  ].join(" "),
};

export const numberInputSizeClasses: Record<NumberInputSize, string> = {
  sm: "min-h-8 text-xs",
  md: "min-h-10 text-sm",
  lg: "min-h-12 text-base",
};

export const numberInputStepperButtonClasses = [
  "dewix-numberinput-stepper",
  "inline-flex items-center justify-center",
  "text-[color:var(--dewix-color-text-muted,#6b7280)]",
  "hover:bg-[color:var(--dewix-color-surface,#f3f4f6)]",
  "hover:text-[color:var(--dewix-color-text,#111827)]",
  "disabled:opacity-35 disabled:pointer-events-none",
  "transition-colors cursor-pointer select-none",
].join(" ");

export const numberInputHelperClasses = [
  "dewix-numberinput-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const numberInputErrorClasses = [
  "dewix-numberinput-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
