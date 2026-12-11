import type { ContextMenuVariant } from "./ContextMenu.types.js";

export const CONTEXT_MENU_VARIANT_OVERRIDE_CLASSES: Record<
  ContextMenuVariant,
  string
> = {
  default: "",
  minimal: "!border-transparent !shadow-[var(--dewix-shadow-sm,0_2px_8px_rgba(0,0,0,0.08))]",
  bordered: "!border-2",
  elevated: "!shadow-[var(--dewix-shadow-xl,0_20px_30px_-10px_rgba(15,23,42,0.22))]"
};
