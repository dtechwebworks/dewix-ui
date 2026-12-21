import type {
  DrawerEasing,
  DrawerOverlayVariant,
  DrawerPosition,
  DrawerSize
} from "./Drawer.types.js";

export const DRAWER_OVERLAY_CLASSES =
  "fixed inset-0 z-[var(--dewix-z-overlay,1200)] flex overflow-hidden";

export const DRAWER_OVERLAY_VARIANT_CLASSES: Record<
  DrawerOverlayVariant,
  string
> = {
  transparent: "bg-transparent",
  light: "bg-white/60",
  dark: "bg-black/50",
  blur: "bg-black/40 backdrop-blur-sm"
};

export const DRAWER_POSITION_CONTAINER_CLASSES: Record<DrawerPosition, string> =
  {
    left: "items-stretch justify-start",
    right: "items-stretch justify-end",
    top: "items-start justify-stretch",
    bottom: "items-end justify-stretch"
  };

export const DRAWER_PANEL_BASE_CLASSES =
  "relative z-[var(--dewix-z-modal,1300)] pointer-events-auto flex flex-col bg-background text-text font-sans border-[length:var(--dewix-border-width-thin)] border-border shadow-dewix-lg focus-visible:outline-none";

export const DRAWER_PANEL_POSITION_CLASSES: Record<DrawerPosition, string> = {
  left: "h-full max-h-screen rounded-r-dewix-lg border-r pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]",
  right:
    "h-full max-h-screen rounded-l-dewix-lg border-l pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]",
  top: "w-full max-w-screen rounded-b-dewix-lg border-b pt-[env(safe-area-inset-top)]",
  bottom:
    "w-full max-w-screen rounded-t-dewix-lg border-t pb-[env(safe-area-inset-bottom)]"
};

export const DRAWER_HORIZONTAL_SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: "w-72 max-w-[100vw]",
  md: "w-96 max-w-[100vw]",
  lg: "w-[32rem] max-w-[100vw]",
  xl: "w-[42rem] max-w-[100vw]",
  full: "w-screen max-w-none rounded-none"
};

export const DRAWER_VERTICAL_SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: "h-56 max-h-[100vh]",
  md: "h-80 max-h-[100vh]",
  lg: "h-[28rem] max-h-[100vh]",
  xl: "h-[36rem] max-h-[100vh]",
  full: "h-screen max-h-none rounded-none"
};

export const DRAWER_EASING_VALUES: Record<DrawerEasing, string> = {
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  spring: "cubic-bezier(0.16, 1, 0.3, 1)"
};

export const DRAWER_CLOSE_BUTTON_CLASSES =
  "absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-dewix-sm text-text-muted hover:text-text hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

export const DRAWER_HEADER_CLASSES =
  "flex flex-col gap-1.5 px-6 pt-6 pb-3 pr-12 shrink-0";

export const DRAWER_TITLE_CLASSES =
  "m-0 text-dewix-lg font-semibold text-text leading-6";

export const DRAWER_DESCRIPTION_CLASSES =
  "m-0 text-dewix-sm text-text-muted leading-5";

export const DRAWER_BODY_CLASSES =
  "flex-1 overflow-y-auto px-6 py-3 text-dewix-sm text-text";

export const DRAWER_FOOTER_CLASSES =
  "flex items-center justify-end gap-2 px-6 pt-3 pb-6 shrink-0 border-t border-[length:var(--dewix-border-width-thin)] border-border";
