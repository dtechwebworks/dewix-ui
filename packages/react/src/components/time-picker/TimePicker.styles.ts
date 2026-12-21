import type { TimePickerSize, TimePickerVariant } from "./TimePicker.types.js";

export const timePickerRootClasses = [
  "dewix-timepicker",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const timePickerLabelClasses = [
  "dewix-timepicker-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const timePickerTriggerBaseClasses = [
  "dewix-timepicker-trigger",
  "relative inline-flex items-center justify-between gap-2",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150",
  "outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
].join(" ");

export const timePickerTriggerVariantClasses: Record<TimePickerVariant, string> = {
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

export const timePickerTriggerSizeClasses: Record<TimePickerSize, string> = {
  sm: "min-h-8 px-2.5 py-1 text-xs",
  md: "min-h-10 px-3 py-2 text-sm",
  lg: "min-h-12 px-4 py-2.5 text-base",
};

export const timePickerPopoverClasses = [
  "dewix-timepicker-popover",
  "z-50",
  "rounded-[var(--dewix-radius-lg,0.75rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "shadow-xl",
  "p-4",
  "outline-none",
  "select-none",
].join(" ");

export const timePickerInlineClasses = [
  "dewix-timepicker-inline",
  "inline-block",
  "rounded-[var(--dewix-radius-lg,0.75rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "p-4",
  "select-none",
].join(" ");

export const timePickerSegmentClasses = [
  "dewix-timepicker-segment",
  "inline-flex items-center justify-center",
  "min-w-[4.25rem] h-[3.75rem] px-2",
  "rounded-[var(--dewix-radius-md,0.5rem)]",
  "text-3xl font-normal tabular-nums leading-none",
  "transition-colors duration-150 cursor-pointer",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]",
].join(" ");

export const timePickerSegmentCompactClasses = [
  "dewix-timepicker-segment",
  "inline-flex items-center justify-center",
  "min-w-[3.25rem] h-[3.25rem] px-1.5",
  "rounded-[var(--dewix-radius-md,0.5rem)]",
  "text-2xl font-normal tabular-nums leading-none",
  "transition-colors duration-150 cursor-pointer",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]",
].join(" ");

export const timePickerPeriodButtonClasses = [
  "dewix-timepicker-period-btn",
  "inline-flex items-center justify-center",
  "w-12 h-7 text-xs font-medium",
  "border border-[color:var(--dewix-color-border,#d1d5db)]",
  "transition-colors duration-150 cursor-pointer",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]",
].join(" ");

export const timePickerDialClasses = [
  "dewix-timepicker-dial",
  "relative mx-auto rounded-full",
  "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
  "touch-none select-none",
].join(" ");

export const timePickerDialNumberClasses = [
  "dewix-timepicker-dial-number",
  "absolute -translate-x-1/2 -translate-y-1/2",
  "inline-flex items-center justify-center",
  "h-9 w-9 rounded-full",
  "text-sm font-medium tabular-nums",
  "transition-colors duration-100 cursor-pointer",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]",
].join(" ");

export const timePickerHelperClasses = [
  "dewix-timepicker-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const timePickerErrorClasses = [
  "dewix-timepicker-error",
  "text-xs text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
