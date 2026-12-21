import type { MenuBarSize, MenuBarVariant } from "./MenuBar.types.js";

export const MENUBAR_BASE_CLASSES =
  "inline-flex items-center font-sans text-[color:var(--dewix-color-text,#0f172a)] select-none";

export const MENUBAR_VARIANT_CLASSES: Record<MenuBarVariant, string> = {
  default:
    "bg-[color:var(--dewix-color-background,#ffffff)] border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-xs,0_1px_2px_rgba(0,0,0,0.04))]",
  bordered:
    "bg-[color:var(--dewix-color-background,#ffffff)] border-2 border-[color:var(--dewix-color-border,#e2e8f0)]",
  elevated:
    "bg-[color:var(--dewix-color-background,#ffffff)] border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-md,0_4px_12px_rgba(0,0,0,0.08))]",
  minimal: "bg-transparent border border-transparent",
  floating:
    "bg-[color:var(--dewix-color-background,#ffffff)] border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-lg,0_10px_25px_-5px_rgba(0,0,0,0.12))] backdrop-blur-md"
};

export const MENUBAR_SIZE_CLASSES: Record<MenuBarSize, string> = {
  sm: "gap-0.5 p-1 rounded-[var(--dewix-radius-sm,0.375rem)]",
  md: "gap-1 p-1 rounded-[var(--dewix-radius-md,0.5rem)]",
  lg: "gap-1.5 p-1.5 rounded-[var(--dewix-radius-lg,0.75rem)]"
};

export const MENUBAR_TRIGGER_BASE_CLASSES =
  "inline-flex items-center gap-1.5 font-medium rounded-[var(--dewix-radius-sm,0.375rem)] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--dewix-color-primary,#2563eb)] cursor-pointer";

export const MENUBAR_TRIGGER_SIZE_CLASSES: Record<MenuBarSize, string> = {
  sm: "px-2 py-1 text-xs",
  md: "px-2.5 py-1.5 text-sm",
  lg: "px-3.5 py-2 text-base"
};

export const MENUBAR_TRIGGER_STATE_CLASSES = {
  idle: "text-[color:var(--dewix-color-text,#0f172a)] hover:bg-[color:var(--dewix-color-surface,#f1f5f9)]",
  open: "bg-[color:var(--dewix-color-surface,#f1f5f9)] text-[color:var(--dewix-color-primary,#2563eb)]",
  disabled: "opacity-50 cursor-not-allowed pointer-events-none"
};
