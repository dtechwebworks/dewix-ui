import type {
  CommandPaletteSize,
  CommandPaletteVariant
} from "./CommandPalette.types.js";

export const COMMAND_PALETTE_OVERLAY_CLASSES =
  "fixed inset-0 z-[var(--dewix-z-overlay,1400)] flex items-start justify-center bg-black/50 backdrop-blur-[2px] p-4 pt-[12vh] sm:pt-[15vh] transition-opacity duration-150 motion-reduce:transition-none";

export const COMMAND_PALETTE_PANEL_BASE_CLASSES =
  "relative z-[var(--dewix-z-modal,1450)] flex w-full flex-col overflow-hidden font-sans text-[color:var(--dewix-color-text,#0f172a)] bg-[color:var(--dewix-color-background,#ffffff)] focus-visible:outline-none transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none";

export const COMMAND_PALETTE_VARIANT_CLASSES: Record<
  CommandPaletteVariant,
  string
> = {
  default:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-xl,0_25px_50px_-12px_rgba(0,0,0,0.25))]",
  minimal:
    "border border-transparent shadow-[var(--dewix-shadow-lg,0_10px_25px_-5px_rgba(0,0,0,0.15))]",
  bordered:
    "border-2 border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[var(--dewix-shadow-md,0_4px_12px_rgba(0,0,0,0.08))]",
  elevated:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-[0_30px_60px_-15px_rgba(15,23,42,0.3)]"
};

export const COMMAND_PALETTE_SIZE_CLASSES: Record<
  CommandPaletteSize,
  string
> = {
  sm: "max-w-[440px] rounded-[var(--dewix-radius-md,0.5rem)] text-xs",
  md: "max-w-[560px] rounded-[var(--dewix-radius-lg,0.75rem)] text-sm",
  lg: "max-w-[680px] rounded-[var(--dewix-radius-xl,1rem)] text-base"
};

export const COMMAND_PALETTE_ITEM_BASE_CLASSES =
  "flex w-full items-center gap-3 rounded-[var(--dewix-radius-md,0.5rem)] px-3 py-2 text-left transition-colors duration-100 motion-reduce:transition-none cursor-pointer select-none";

export const COMMAND_PALETTE_ITEM_ACTIVE_CLASSES =
  "bg-[color:var(--dewix-color-surface,#f1f5f9)] text-[color:var(--dewix-color-text,#0f172a)]";

export const COMMAND_PALETTE_ITEM_DESTRUCTIVE_CLASSES =
  "text-[color:var(--dewix-color-error,#dc2626)]";

export const COMMAND_PALETTE_ITEM_DISABLED_CLASSES =
  "opacity-50 cursor-not-allowed pointer-events-none";

export const COMMAND_PALETTE_HIDE_SCROLLBAR_CLASSES =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";
