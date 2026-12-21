import type { PaginationSize, PaginationVariant } from "./Pagination.types.js";

export const PAGINATION_NAV_CLASSES =
  "flex flex-col gap-2 font-sans text-text";

export const PAGINATION_ROW_CLASSES =
  "flex flex-wrap items-center gap-2";

export const PAGINATION_LIST_CLASSES =
  "m-0 p-0 list-none flex flex-wrap items-center gap-1";

export const PAGINATION_BUTTON_BASE_CLASSES =
  "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer select-none disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed";

export const PAGINATION_SIZE_CLASSES: Record<PaginationSize, string> = {
  sm: "min-w-7 h-7 px-2 text-dewix-xs",
  md: "min-w-8 h-8 px-2.5 text-dewix-sm",
  lg: "min-w-10 h-10 px-3 text-dewix-md"
};

export const PAGINATION_VARIANT_CLASSES: Record<
  PaginationVariant,
  { active: string; inactive: string; radius: string }
> = {
  default: {
    active: "bg-primary text-primary-foreground shadow-dewix-sm",
    inactive:
      "bg-background text-text border border-[length:var(--dewix-border-width-thin)] border-border hover:bg-surface",
    radius: "rounded-dewix-md"
  },
  outlined: {
    active:
      "border-2 border-primary text-primary bg-primary/10 font-semibold",
    inactive:
      "border border-[length:var(--dewix-border-width-thin)] border-border text-text hover:bg-surface",
    radius: "rounded-dewix-md"
  },
  filled: {
    active: "bg-primary text-primary-foreground",
    inactive: "bg-surface text-text hover:bg-border/60",
    radius: "rounded-dewix-md"
  },
  soft: {
    active: "bg-primary/15 text-primary font-semibold",
    inactive: "text-text-muted hover:bg-surface hover:text-text",
    radius: "rounded-dewix-md"
  },
  minimal: {
    active: "text-primary font-semibold underline underline-offset-4",
    inactive: "text-text-muted hover:text-text",
    radius: "rounded-dewix-sm"
  },
  rounded: {
    active: "bg-primary text-primary-foreground shadow-dewix-sm",
    inactive:
      "bg-background text-text border border-[length:var(--dewix-border-width-thin)] border-border hover:bg-surface",
    radius: "rounded-full"
  }
};

export const PAGINATION_ELLIPSIS_CLASSES =
  "inline-flex items-center justify-center text-text-muted select-none px-1";

export const PAGINATION_INFO_CLASSES =
  "text-dewix-xs text-text-muted tabular-nums";
