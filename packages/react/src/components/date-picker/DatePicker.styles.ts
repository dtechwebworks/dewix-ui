import type { DatePickerSize, DatePickerVariant } from "./DatePicker.types.js";

export const datePickerRootClasses = [
  "dewix-datepicker",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const datePickerLabelClasses = [
  "dewix-datepicker-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const datePickerTriggerBaseClasses = [
  "dewix-datepicker-trigger",
  "relative inline-flex items-center justify-between gap-2",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150",
  "outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
].join(" ");

export const datePickerTriggerVariantClasses: Record<DatePickerVariant, string> = {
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

export const datePickerTriggerSizeClasses: Record<DatePickerSize, string> = {
  sm: "min-h-8 px-2.5 py-1 text-xs",
  md: "min-h-10 px-3 py-2 text-sm",
  lg: "min-h-12 px-4 py-2.5 text-base",
};

export const datePickerPopoverClasses = [
  "dewix-datepicker-popover",
  "z-50",
  "rounded-[var(--dewix-radius-lg,0.5rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "shadow-lg",
  "p-3",
  "outline-none",
].join(" ");

export const datePickerInlineClasses = [
  "dewix-datepicker-inline",
  "inline-block",
  "rounded-[var(--dewix-radius-lg,0.5rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "p-3",
].join(" ");

export const datePickerNavButtonClasses = [
  "dewix-datepicker-nav-btn",
  "inline-flex items-center justify-center",
  "h-7 w-7 rounded-[var(--dewix-radius-sm,0.25rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "hover:bg-[color:var(--dewix-color-surface,#f3f4f6)]",
  "disabled:opacity-40 disabled:pointer-events-none",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]",
  "transition-colors cursor-pointer",
].join(" ");

export const datePickerDayBaseClasses = [
  "dewix-datepicker-day",
  "relative inline-flex items-center justify-center",
  "h-8 w-8 rounded-[var(--dewix-radius-sm,0.25rem)]",
  "text-sm font-normal select-none",
  "transition-colors duration-100",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:z-10",
].join(" ");

export const datePickerHelperClasses = [
  "dewix-datepicker-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const datePickerErrorClasses = [
  "dewix-datepicker-error",
  "text-xs text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
