import type {
  BadgeColorScheme,
  BadgeRadius,
  BadgeSize,
  BadgeVariant
} from "./Badge.types.js";

export const BADGE_BASE_CLASSES =
  "items-center justify-center font-sans font-medium whitespace-nowrap select-none transition-colors duration-150";

export const BADGE_INLINE_CLASSES = "inline-flex";

export const BADGE_BLOCK_CLASSES = "flex w-full";

export const BADGE_DISABLED_CLASSES = "opacity-50 pointer-events-none";

export const BADGE_SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "h-5 px-2 text-dewix-xs gap-1",
  md: "h-6 px-2.5 text-dewix-xs gap-1.5",
  lg: "h-7 px-3 text-dewix-sm gap-1.5"
};

export const BADGE_RADIUS_CLASSES: Record<BadgeRadius, string> = {
  sm: "rounded-dewix-sm",
  md: "rounded-dewix-md",
  lg: "rounded-dewix-lg",
  full: "rounded-full"
};

export const BADGE_ICON_SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "h-3 w-3 shrink-0 inline-flex items-center justify-center",
  md: "h-3.5 w-3.5 shrink-0 inline-flex items-center justify-center",
  lg: "h-4 w-4 shrink-0 inline-flex items-center justify-center"
};

export const BADGE_DOT_SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "h-1.5 w-1.5 rounded-full shrink-0",
  md: "h-2 w-2 rounded-full shrink-0",
  lg: "h-2.5 w-2.5 rounded-full shrink-0"
};

export const BADGE_DOT_COLOR_CLASSES: Record<BadgeColorScheme, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-[var(--dewix-color-success)]",
  danger: "bg-danger",
  warning: "bg-[var(--dewix-color-warning)]",
  info: "bg-[var(--dewix-color-info)]",
  neutral: "bg-text-muted"
};

export const BADGE_VARIANT_COLOR_CLASSES: Record<
  BadgeVariant,
  Record<BadgeColorScheme, string>
> = {
  solid: {
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    success: "bg-[var(--dewix-color-success)] text-primary-foreground",
    danger: "bg-danger text-danger-foreground",
    warning: "bg-[var(--dewix-color-warning)] text-primary-foreground",
    info: "bg-[var(--dewix-color-info)] text-primary-foreground",
    neutral: "bg-text-muted text-background"
  },
  soft: {
    primary:
      "bg-[color-mix(in_srgb,var(--dewix-color-primary)_14%,transparent)] text-primary",
    secondary:
      "bg-[color-mix(in_srgb,var(--dewix-color-secondary)_14%,transparent)] text-secondary",
    success:
      "bg-[color-mix(in_srgb,var(--dewix-color-success)_14%,transparent)] text-[var(--dewix-color-success)]",
    danger:
      "bg-[color-mix(in_srgb,var(--dewix-color-error)_14%,transparent)] text-danger",
    warning:
      "bg-[color-mix(in_srgb,var(--dewix-color-warning)_14%,transparent)] text-[var(--dewix-color-warning)]",
    info:
      "bg-[color-mix(in_srgb,var(--dewix-color-info)_14%,transparent)] text-[var(--dewix-color-info)]",
    neutral: "bg-surface text-text-muted"
  },
  outline: {
    primary:
      "border border-[length:var(--dewix-border-width-thin)] border-primary bg-transparent text-primary",
    secondary:
      "border border-[length:var(--dewix-border-width-thin)] border-secondary bg-transparent text-secondary",
    success:
      "border border-[length:var(--dewix-border-width-thin)] border-[var(--dewix-color-success)] bg-transparent text-[var(--dewix-color-success)]",
    danger:
      "border border-[length:var(--dewix-border-width-thin)] border-danger bg-transparent text-danger",
    warning:
      "border border-[length:var(--dewix-border-width-thin)] border-[var(--dewix-color-warning)] bg-transparent text-[var(--dewix-color-warning)]",
    info:
      "border border-[length:var(--dewix-border-width-thin)] border-[var(--dewix-color-info)] bg-transparent text-[var(--dewix-color-info)]",
    neutral:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-transparent text-text-muted"
  },
  subtle: {
    primary:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-primary",
    secondary:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-secondary",
    success:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-[var(--dewix-color-success)]",
    danger:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-danger",
    warning:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-[var(--dewix-color-warning)]",
    info:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-[var(--dewix-color-info)]",
    neutral:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text"
  },
  dot: {
    primary:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    secondary:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    success:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    danger:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    warning:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    info:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text",
    neutral:
      "border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text-muted"
  }
};

export const BADGE_REMOVE_BUTTON_CLASSES =
  "inline-flex items-center justify-center h-3.5 w-3.5 rounded-full opacity-75 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current cursor-pointer disabled:cursor-not-allowed";
