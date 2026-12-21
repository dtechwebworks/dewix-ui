import type { BreadcrumbSize, BreadcrumbVariant } from "./Breadcrumb.types.js";

export const BREADCRUMB_NAV_CLASSES = "font-sans text-text";

export const BREADCRUMB_LIST_BASE_CLASSES =
  "m-0 p-0 list-none flex flex-wrap items-center";

export const BREADCRUMB_SIZE_CLASSES: Record<BreadcrumbSize, string> = {
  sm: "text-dewix-xs gap-1",
  md: "text-dewix-sm gap-1.5",
  lg: "text-dewix-md gap-2"
};

export const BREADCRUMB_ITEM_BASE_CLASSES =
  "inline-flex items-center gap-1 min-w-0";

export const BREADCRUMB_LINK_BASE_CLASSES =
  "inline-flex items-center gap-1.5 rounded-dewix-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";

export const BREADCRUMB_LINK_VARIANT_CLASSES: Record<
  BreadcrumbVariant,
  string
> = {
  default: "text-text-muted hover:text-text",
  pills:
    "px-2 py-0.5 rounded-full bg-surface text-text-muted hover:text-text hover:bg-border/50",
  underline:
    "text-text-muted hover:text-text underline-offset-4 hover:underline",
  minimal: "text-text-muted hover:text-primary"
};

export const BREADCRUMB_CURRENT_BASE_CLASSES =
  "inline-flex items-center gap-1.5 font-semibold text-text";

export const BREADCRUMB_CURRENT_VARIANT_CLASSES: Record<
  BreadcrumbVariant,
  string
> = {
  default: "",
  pills: "px-2 py-0.5 rounded-full bg-primary/10 text-primary",
  underline: "underline underline-offset-4",
  minimal: "text-text"
};

export const BREADCRUMB_DISABLED_CLASSES =
  "opacity-50 pointer-events-none cursor-not-allowed";

export const BREADCRUMB_SEPARATOR_CLASSES =
  "inline-flex items-center select-none text-text-muted shrink-0";

export const BREADCRUMB_OVERFLOW_BUTTON_CLASSES =
  "inline-flex items-center justify-center rounded-dewix-sm px-1.5 py-0.5 text-text-muted hover:text-text hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";
