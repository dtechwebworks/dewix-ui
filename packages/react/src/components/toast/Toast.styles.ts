import type {
  ToastEasing,
  ToastPosition,
  ToastVariant
} from "./Toast.types.js";

export const TOAST_VIEWPORT_BASE_CLASSES =
  "fixed z-[var(--dewix-z-toast,1600)] pointer-events-none flex gap-2.5 p-4 max-w-full w-full sm:w-auto sm:max-w-md";

export const TOAST_POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-left":
    "top-[env(safe-area-inset-top)] left-0 flex-col items-stretch sm:items-start",
  "top-center":
    "top-[env(safe-area-inset-top)] left-1/2 -translate-x-1/2 flex-col items-stretch sm:items-center",
  "top-right":
    "top-[env(safe-area-inset-top)] right-0 flex-col items-stretch sm:items-end",
  "bottom-left":
    "bottom-[env(safe-area-inset-bottom)] left-0 flex-col-reverse items-stretch sm:items-start",
  "bottom-center":
    "bottom-[env(safe-area-inset-bottom)] left-1/2 -translate-x-1/2 flex-col-reverse items-stretch sm:items-center",
  "bottom-right":
    "bottom-[env(safe-area-inset-bottom)] right-0 flex-col-reverse items-stretch sm:items-end"
};

export const TOAST_CARD_BASE_CLASSES =
  "pointer-events-auto relative flex w-full sm:min-w-[20rem] sm:max-w-md items-start gap-3 rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] p-4 font-sans shadow-dewix-lg bg-background text-text";

export const TOAST_VARIANT_CLASSES: Record<ToastVariant, string> = {
  default: "border-border bg-background text-text",
  success: "border-success/40 bg-background text-text",
  error: "border-error/40 bg-background text-text",
  warning: "border-warning/40 bg-background text-text",
  info: "border-info/40 bg-background text-text",
  loading: "border-border bg-background text-text"
};

export const TOAST_ICON_VARIANT_CLASSES: Record<ToastVariant, string> = {
  default: "text-text-muted",
  success: "text-success",
  error: "text-error",
  warning: "text-warning",
  info: "text-info",
  loading: "text-primary"
};

export const TOAST_CLOSE_BUTTON_CLASSES =
  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-dewix-sm text-text-muted hover:text-text hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";

export const TOAST_ACTION_BUTTON_CLASSES =
  "inline-flex items-center justify-center rounded-dewix-sm px-2.5 py-1 text-dewix-xs font-medium bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";

export const TOAST_SECONDARY_ACTION_BUTTON_CLASSES =
  "inline-flex items-center justify-center rounded-dewix-sm px-2.5 py-1 text-dewix-xs font-medium border border-[length:var(--dewix-border-width-thin)] border-border bg-surface text-text hover:bg-surface/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";

export const TOAST_EASING_VALUES: Record<ToastEasing, string> = {
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  spring: "cubic-bezier(0.16, 1, 0.3, 1)"
};
