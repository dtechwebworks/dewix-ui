import type {
  ColorPickerSize,
  ColorPickerVariant,
} from "./ColorPicker.types.js";

export const colorPickerRootClasses = [
  "dewix-colorpicker",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const colorPickerLabelClasses = [
  "dewix-colorpicker-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const colorPickerTriggerBaseClasses = [
  "dewix-colorpicker-trigger",
  "inline-flex items-center justify-between gap-2",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150 outline-none cursor-pointer",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
].join(" ");

export const colorPickerVariantClasses: Record<ColorPickerVariant, string> = {
  default: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border border-[color:var(--dewix-color-border,#d1d5db)]",
    "hover:border-[color:var(--dewix-color-text-muted,#6b7280)]",
  ].join(" "),
  outline: [
    "bg-transparent",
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

export const colorPickerSizeClasses: Record<ColorPickerSize, string> = {
  sm: "min-h-8 px-2 py-1 text-xs",
  md: "min-h-10 px-2.5 py-1.5 text-sm",
  lg: "min-h-12 px-3 py-2 text-base",
};

export const colorPickerSwatchSizeClasses: Record<ColorPickerSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export const colorPickerPopoverClasses = [
  "dewix-colorpicker-popover",
  "z-50 w-64",
  "rounded-[var(--dewix-radius-lg,0.75rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "shadow-xl p-3 outline-none select-none",
].join(" ");

export const colorPickerHelperClasses = [
  "dewix-colorpicker-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const colorPickerErrorClasses = [
  "dewix-colorpicker-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
