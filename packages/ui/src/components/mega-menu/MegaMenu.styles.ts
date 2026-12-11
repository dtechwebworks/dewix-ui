import type { MegaMenuSize, MegaMenuVariant } from "./MegaMenu.types.js";

export const MEGAMENU_BASE_CLASSES =
  "z-[var(--dewix-z-popover,1400)] font-sans text-[color:var(--dewix-color-text,#0f172a)] bg-[color:var(--dewix-color-background,#ffffff)] focus-visible:outline-none transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none";

export const MEGAMENU_VARIANT_CLASSES: Record<MegaMenuVariant, string> = {
  default:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-lg,0_10px_25px_-5px_rgba(0,0,0,0.1))]",
  bordered:
    "border-2 border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-sm,0_1px_2px_0_rgba(0,0,0,0.05))]",
  elevated:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-xl,0_20px_25px_-5px_rgba(0,0,0,0.15))]",
  minimal:
    "border border-transparent shadow-[var(--dewix-shadow-md,0_4px_12px_-2px_rgba(0,0,0,0.08))]",
  floating:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-xl,0_20px_30px_-10px_rgba(15,23,42,0.18))] backdrop-blur-md"
};

export const MEGAMENU_SIZE_CLASSES: Record<MegaMenuSize, string> = {
  sm: "p-3 text-xs rounded-[var(--dewix-radius-md,0.5rem)]",
  md: "p-5 text-sm rounded-[var(--dewix-radius-lg,0.75rem)]",
  lg: "p-6 text-base rounded-[var(--dewix-radius-xl,1rem)]"
};

export const MEGAMENU_ITEM_CLASSES =
  "group flex w-full items-start gap-3 rounded-[var(--dewix-radius-md,0.5rem)] px-2.5 py-2 text-left transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--dewix-color-primary,#2563eb)]";

export const MEGAMENU_ITEM_INTERACTIVE_CLASSES =
  "hover:bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-text,#0f172a)] cursor-pointer";

export const MEGAMENU_ITEM_DISABLED_CLASSES =
  "opacity-50 cursor-not-allowed pointer-events-none select-none";
