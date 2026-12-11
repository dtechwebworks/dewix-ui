import type {
  DropdownMenuItemVariant,
  DropdownMenuSize,
  DropdownMenuVariant
} from "./DropdownMenu.types.js";

export const DROPDOWN_MENU_CONTENT_BASE_CLASSES =
  "z-[var(--dewix-z-popover,1500)] min-w-[11rem] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-dewix-md font-sans text-text focus-visible:outline-none p-1";

export const DROPDOWN_MENU_VARIANT_CLASSES: Record<
  DropdownMenuVariant,
  string
> = {
  default:
    "bg-background border border-[length:var(--dewix-border-width-thin)] border-border shadow-dewix-md",
  bordered:
    "bg-background border-2 border-border shadow-dewix-sm",
  soft: "bg-surface border border-[length:var(--dewix-border-width-thin)] border-border/60 shadow-dewix-md"
};

export const DROPDOWN_MENU_SIZE_CONTENT_CLASSES: Record<
  DropdownMenuSize,
  string
> = {
  sm: "text-dewix-xs p-1",
  md: "text-dewix-sm p-1.5",
  lg: "text-dewix-md p-2"
};

export const DROPDOWN_MENU_ITEM_BASE_CLASSES =
  "relative flex w-full select-none items-center gap-2 rounded-dewix-sm outline-none transition-colors cursor-pointer";

export const DROPDOWN_MENU_ITEM_SIZE_CLASSES: Record<
  DropdownMenuSize,
  string
> = {
  sm: "px-2 py-1 text-dewix-xs min-h-7",
  md: "px-2.5 py-1.5 text-dewix-sm min-h-8",
  lg: "px-3 py-2 text-dewix-md min-h-9"
};

export const DROPDOWN_MENU_ITEM_VARIANT_CLASSES: Record<
  DropdownMenuItemVariant,
  string
> = {
  default:
    "text-text data-[highlighted=true]:bg-surface hover:bg-surface focus-visible:bg-surface",
  danger:
    "text-error data-[highlighted=true]:bg-error/10 hover:bg-error/10 focus-visible:bg-error/10"
};

export const DROPDOWN_MENU_ITEM_DISABLED_CLASSES =
  "opacity-50 pointer-events-none cursor-not-allowed";

export const DROPDOWN_MENU_LABEL_CLASSES =
  "px-2.5 py-1.5 text-dewix-xs font-semibold text-text-muted select-none";

export const DROPDOWN_MENU_SEPARATOR_CLASSES =
  "my-1 h-px bg-border";

export const DROPDOWN_MENU_SHORTCUT_CLASSES =
  "ml-auto pl-4 text-dewix-xs tracking-wider text-text-muted";

export const DROPDOWN_MENU_DESCRIPTION_CLASSES =
  "text-dewix-xs text-text-muted leading-4";

export const DROPDOWN_MENU_INDICATOR_CLASSES =
  "inline-flex h-4 w-4 shrink-0 items-center justify-center text-primary";
