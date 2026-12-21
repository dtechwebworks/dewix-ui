import type { FileUploadSize, FileUploadVariant } from "./FileUpload.types.js";

export const fileUploadRootClasses = [
  "dewix-fileupload",
  "flex flex-col gap-2",
].join(" ");

export const fileUploadLabelClasses = [
  "dewix-fileupload-label",
  "inline-flex items-center gap-1",
  "text-[length:var(--dewix-font-size-sm,0.875rem)]",
  "font-medium",
  "text-[color:var(--dewix-color-text,#111827)]",
  "select-none",
].join(" ");

export const fileUploadZoneBaseClasses = [
  "dewix-fileupload-zone",
  "relative flex flex-col items-center justify-center text-center",
  "rounded-[var(--dewix-radius-lg,0.75rem)]",
  "transition-colors duration-150 outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
].join(" ");

export const fileUploadVariantClasses: Record<FileUploadVariant, string> = {
  dropzone: [
    "border-2 border-dashed border-[color:var(--dewix-color-border,#d1d5db)]",
    "bg-[color:var(--dewix-color-surface,#f9fafb)]",
    "hover:border-[color:var(--dewix-color-primary,#2563eb)]",
    "cursor-pointer",
  ].join(" "),
  compact: [
    "flex-row justify-between text-left",
    "border border-dashed border-[color:var(--dewix-color-border,#d1d5db)]",
    "bg-[color:var(--dewix-color-surface,#f9fafb)]",
    "hover:border-[color:var(--dewix-color-primary,#2563eb)]",
    "cursor-pointer",
  ].join(" "),
  button: [
    "items-start text-left border-0 bg-transparent p-0",
  ].join(" "),
  avatar: [
    "rounded-full overflow-hidden",
    "border-2 border-dashed border-[color:var(--dewix-color-border,#d1d5db)]",
    "bg-[color:var(--dewix-color-surface,#f9fafb)]",
    "hover:border-[color:var(--dewix-color-primary,#2563eb)]",
    "cursor-pointer",
  ].join(" "),
  minimal: [
    "border border-[color:var(--dewix-color-border,#e5e7eb)]",
    "bg-transparent",
    "hover:bg-[color:var(--dewix-color-surface,#f9fafb)]",
    "cursor-pointer",
  ].join(" "),
};

export const fileUploadSizeClasses: Record<FileUploadSize, string> = {
  sm: "p-3 gap-1.5 text-xs",
  md: "p-5 gap-2 text-sm",
  lg: "p-7 gap-3 text-base",
};

export const fileUploadAvatarSizeClasses: Record<FileUploadSize, string> = {
  sm: "h-16 w-16 p-1",
  md: "h-24 w-24 p-2",
  lg: "h-32 w-32 p-2",
};

export const fileUploadListClasses = [
  "dewix-fileupload-list",
  "flex flex-col gap-2",
].join(" ");

export const fileUploadItemClasses = [
  "dewix-fileupload-item",
  "flex items-center justify-between gap-3",
  "rounded-[var(--dewix-radius-md,0.5rem)]",
  "border border-[color:var(--dewix-color-border,#e5e7eb)]",
  "bg-[color:var(--dewix-color-background,#ffffff)]",
  "p-2.5 text-sm",
].join(" ");

export const fileUploadHelperClasses = [
  "dewix-fileupload-helper",
  "text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]",
].join(" ");

export const fileUploadErrorClasses = [
  "dewix-fileupload-error",
  "text-xs font-medium text-[color:var(--dewix-color-danger,#dc2626)]",
].join(" ");
