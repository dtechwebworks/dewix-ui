import type { ComboboxSize, ComboboxVariant } from "./Combobox.types.js";

export const comboboxRootClasses = [
  "dewix-combobox",
  "inline-flex flex-col gap-1.5",
].join(" ");

export const comboboxLabelClasses = [
  "dewix-combobox-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const comboboxControlBaseClasses = [
  "dewix-combobox-control",
  "relative flex flex-wrap items-center gap-1.5",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "transition-colors duration-150",
  "focus-within:ring-2 focus-within:ring-[var(--dewix-color-primary,#2563eb)] focus-within:ring-offset-1",
].join(" ");

export const comboboxVariantClasses: Record<ComboboxVariant, string> = {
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

export const comboboxSizeClasses: Record<ComboboxSize, string> = {
  sm: "min-h-8 px-2.5 py-1 text-xs",
  md: "min-h-10 px-3 py-1.5 text-sm",
  lg: "min-h-12 px-3.5 py-2 text-base",
};

export const comboboxDropdownClasses = [
  "dewix-combobox-dropdown",
  "z-50 overflow-y-auto",
  "rounded-[var(--dewix-radius-md,0.5rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "text-[color:var(--dewix-color-text,#111827)]",
  "shadow-lg p-1",
  "outline-none",
].join(" ");

export const comboboxHideScrollbarClasses =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

export const comboboxOptionBaseClasses = [
  "dewix-combobox-option",
  "flex w-full items-center justify-between gap-2",
  "rounded-[var(--dewix-radius-sm,0.25rem)]",
  "px-2.5 py-1.5 text-left text-sm",
  "transition-colors duration-100 select-none",
].join(" ");

export const comboboxTagClasses = [
  "dewix-combobox-tag",
  "inline-flex items-center gap-1",
  "rounded-[var(--dewix-radius-sm,0.25rem)]",
  "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "px-1.5 py-0.5 text-xs font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
].join(" ");

export const comboboxHelperClasses = [
  "dewix-combobox-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const comboboxErrorClasses = [
  "dewix-combobox-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
