import type { FormLayout, FormVariant } from "./Form.types.js";

export const formRootBaseClasses = [
  "dewix-form",
  "flex flex-col",
].join(" ");

export const formVariantGapClasses: Record<FormVariant, string> = {
  compact: "gap-2.5",
  default: "gap-4",
  comfortable: "gap-6",
};

export const formFieldLayoutClasses: Record<FormLayout, string> = {
  vertical: "flex flex-col gap-1.5",
  horizontal: "grid grid-cols-1 sm:grid-cols-[180px_1fr] sm:items-start gap-2 sm:gap-4",
  inline: "inline-flex flex-wrap items-center gap-2",
};

export const formLabelClasses = [
  "dewix-form-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const formDescriptionClasses = [
  "dewix-form-description",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const formErrorMessageClasses = [
  "dewix-form-message",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");

export const formSuccessMessageClasses = [
  "dewix-form-message",
  "text-xs font-medium text-[color:var(--dewix-color-success,#16a34a)]",
].join(" ");

export const formFieldsetClasses = [
  "dewix-form-fieldset",
  "flex flex-col gap-3 rounded-[var(--dewix-radius-md,0.5rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)] p-4",
  "disabled:opacity-60",
].join(" ");
