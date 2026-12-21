import type {
  OTPInputAlign,
  OTPInputSize,
  OTPInputVariant,
} from "./OTPInput.types.js";

export const otpInputRootClasses = [
  "dewix-otpinput",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const otpInputLabelClasses = [
  "dewix-otpinput-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const otpInputAlignClasses: Record<OTPInputAlign, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
};

export const otpInputCellBaseClasses = [
  "dewix-otpinput-cell",
  "text-center font-semibold tabular-nums",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150 outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
  "focus:ring-2 focus:ring-[var(--dewix-color-primary,#2563eb)] focus:ring-offset-1",
  "disabled:opacity-50 disabled:cursor-not-allowed",
].join(" ");

export const otpInputVariantClasses: Record<OTPInputVariant, string> = {
  outline: [
    "rounded-[var(--dewix-radius-md,0.375rem)]",
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border border-[color:var(--dewix-color-border,#d1d5db)]",
    "focus:border-[color:var(--dewix-color-primary,#2563eb)]",
  ].join(" "),
  filled: [
    "rounded-[var(--dewix-radius-md,0.375rem)]",
    "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
    "border border-transparent",
    "focus:bg-[color:var(--dewix-color-background,#ffffff)]",
    "focus:border-[color:var(--dewix-color-primary,#2563eb)]",
  ].join(" "),
  underlined: [
    "rounded-none",
    "bg-transparent",
    "border-0 border-b-2 border-[color:var(--dewix-color-border,#d1d5db)]",
    "focus:border-b-[color:var(--dewix-color-primary,#2563eb)]",
  ].join(" "),
};

export const otpInputSizeClasses: Record<OTPInputSize, string> = {
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
};

export const otpInputHelperClasses = [
  "dewix-otpinput-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const otpInputErrorClasses = [
  "dewix-otpinput-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
