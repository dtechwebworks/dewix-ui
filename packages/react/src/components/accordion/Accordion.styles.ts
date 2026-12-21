import type {
  AccordionRadius,
  AccordionSize,
  AccordionVariant
} from "./Accordion.types.js";

export const ACCORDION_RADIUS_CLASSES: Record<AccordionRadius, string> = {
  none: "rounded-none",
  sm: "rounded-dewix-sm",
  md: "rounded-dewix-md",
  lg: "rounded-dewix-lg"
};

export const ACCORDION_ROOT_VARIANT_CLASSES: Record<AccordionVariant, string> = {
  default: "flex flex-col divide-y divide-border border-y border-border",
  bordered:
    "flex flex-col divide-y divide-border border border-[length:var(--dewix-border-width-thin)] border-border bg-background overflow-hidden",
  separated: "flex flex-col gap-2.5",
  contained:
    "flex flex-col divide-y divide-border border border-[length:var(--dewix-border-width-thin)] border-border bg-surface overflow-hidden",
  ghost: "flex flex-col gap-1"
};

export const ACCORDION_ITEM_VARIANT_CLASSES: Record<AccordionVariant, string> = {
  default: "bg-transparent",
  bordered: "bg-background",
  separated:
    "border border-[length:var(--dewix-border-width-thin)] border-border bg-background overflow-hidden",
  contained: "bg-transparent",
  ghost: "bg-transparent"
};

export const ACCORDION_TRIGGER_BASE_CLASSES =
  "flex w-full items-center justify-between gap-3 text-left font-sans font-medium text-text transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed";

export const ACCORDION_TRIGGER_VARIANT_CLASSES: Record<
  AccordionVariant,
  string
> = {
  default: "hover:bg-surface/70 data-[state=open]:text-text",
  bordered: "hover:bg-surface/70 data-[state=open]:bg-surface/40",
  separated: "hover:bg-surface/70 data-[state=open]:bg-surface/50",
  contained: "hover:bg-background/60 data-[state=open]:bg-background/80",
  ghost: "rounded-dewix-md hover:bg-surface data-[state=open]:bg-surface/70"
};

export const ACCORDION_TRIGGER_SIZE_CLASSES: Record<AccordionSize, string> = {
  sm: "px-3 py-2 text-dewix-xs",
  md: "px-4 py-3 text-dewix-sm",
  lg: "px-5 py-4 text-dewix-md"
};

export const ACCORDION_CONTENT_INNER_SIZE_CLASSES: Record<
  AccordionSize,
  string
> = {
  sm: "px-3 pb-2.5 pt-0.5 text-dewix-xs text-text-muted",
  md: "px-4 pb-3.5 pt-1 text-dewix-sm text-text-muted",
  lg: "px-5 pb-4.5 pt-1.5 text-dewix-md text-text-muted"
};

export const ACCORDION_BADGE_CLASSES =
  "inline-flex items-center justify-center rounded-full bg-surface px-2 py-0.5 text-dewix-xs font-medium text-text-muted border border-[length:var(--dewix-border-width-thin)] border-border shrink-0";

export const ACCORDION_SUBTITLE_CLASSES =
  "block text-dewix-xs font-normal text-text-muted mt-0.5";

export const ACCORDION_INDICATOR_CLASSES =
  "inline-flex shrink-0 items-center justify-center text-text-muted transition-transform duration-200 motion-reduce:transition-none";
