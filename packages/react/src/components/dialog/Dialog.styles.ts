import type {
  DialogEasing,
  DialogOverlayVariant,
  DialogPosition,
  DialogSize
} from "./Dialog.types.js";

export const DIALOG_OVERLAY_CLASSES =
  "fixed inset-0 z-[var(--dewix-z-overlay,1200)] flex overflow-y-auto";

export const DIALOG_OVERLAY_VARIANT_CLASSES: Record<
  DialogOverlayVariant,
  string
> = {
  transparent: "bg-transparent",
  light: "bg-white/60",
  dark: "bg-black/50",
  blur: "bg-black/40 backdrop-blur-sm"
};

export const DIALOG_POSITION_CLASSES: Record<DialogPosition, string> = {
  center:
    "items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]",
  top: "items-start justify-center p-4 pt-[max(2rem,env(safe-area-inset-top))]",
  bottom:
    "items-end justify-center p-4 pb-[max(2rem,env(safe-area-inset-bottom))]",
  left: "items-stretch justify-start p-0",
  right: "items-stretch justify-end p-0",
  "top-left":
    "items-start justify-start p-4 pt-[max(1rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))]",
  "top-right":
    "items-start justify-end p-4 pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))]",
  "bottom-left":
    "items-end justify-start p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]",
  "bottom-right":
    "items-end justify-end p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pr-[max(1rem,env(safe-area-inset-right))]"
};

export const DIALOG_PANEL_BASE_CLASSES =
  "relative z-[var(--dewix-z-modal,1300)] pointer-events-auto flex flex-col max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] bg-background text-text font-sans rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] border-border shadow-dewix-lg focus-visible:outline-none";

export const DIALOG_SIDE_PANEL_CLASSES: Partial<Record<DialogPosition, string>> = {
  left: "h-full max-h-none max-w-full rounded-none rounded-r-dewix-lg",
  right: "h-full max-h-none max-w-full rounded-none rounded-l-dewix-lg"
};

export const DIALOG_SIZE_CLASSES: Record<DialogSize, string> = {
  xs: "w-full max-w-xs",
  sm: "w-full max-w-sm",
  md: "w-full max-w-md",
  lg: "w-full max-w-lg",
  xl: "w-full max-w-xl",
  "2xl": "w-full max-w-2xl",
  full: "w-[calc(100vw-2rem)] h-[calc(100vh-2rem)] max-w-none"
};

export const DIALOG_EASING_VALUES: Record<DialogEasing, string> = {
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  spring: "cubic-bezier(0.16, 1, 0.3, 1)"
};

export const DIALOG_CLOSE_BUTTON_CLASSES =
  "absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-dewix-sm text-text-muted hover:text-text hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

export const DIALOG_HEADER_CLASSES =
  "flex flex-col gap-1.5 px-6 pt-6 pb-3 pr-12 shrink-0";

export const DIALOG_TITLE_CLASSES =
  "m-0 text-dewix-lg font-semibold text-text leading-6";

export const DIALOG_DESCRIPTION_CLASSES =
  "m-0 text-dewix-sm text-text-muted leading-5";

export const DIALOG_BODY_CLASSES =
  "flex-1 overflow-y-auto px-6 py-3 text-dewix-sm text-text";

export const DIALOG_FOOTER_CLASSES =
  "flex items-center justify-end gap-2 px-6 pt-3 pb-6 shrink-0";
