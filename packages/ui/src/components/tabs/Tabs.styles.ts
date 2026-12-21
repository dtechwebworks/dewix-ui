import type {
  TabsOrientation,
  TabsPlacement,
  TabsSize,
  TabsVariant
} from "./Tabs.types.js";

export const TABS_ROOT_PLACEMENT_CLASSES: Record<TabsPlacement, string> = {
  top: "flex flex-col",
  bottom: "flex flex-col-reverse",
  left: "flex flex-row items-start",
  right: "flex flex-row-reverse items-start"
};

export const TABS_LIST_BASE_CLASSES =
  "relative flex shrink-0 font-sans";

export const TABS_LIST_ORIENTATION_CLASSES: Record<TabsOrientation, string> = {
  horizontal: "flex-row items-center",
  vertical: "flex-col items-stretch"
};

export const TABS_LIST_SCROLLABLE_CLASSES: Record<TabsOrientation, string> = {
  horizontal: "overflow-x-auto max-w-full",
  vertical: "overflow-y-auto max-h-full"
};

export const TABS_LIST_HIDE_SCROLLBAR_CLASSES =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

export const TABS_LIST_VARIANT_CLASSES: Record<
  TabsVariant,
  Record<TabsOrientation, string>
> = {
  underline: {
    horizontal: "gap-1 border-b border-[length:var(--dewix-border-width-thin)] border-border",
    vertical: "gap-1 border-r border-[length:var(--dewix-border-width-thin)] border-border"
  },
  pills: {
    horizontal: "gap-1.5",
    vertical: "gap-1.5"
  },
  enclosed: {
    horizontal: "gap-1 border-b border-[length:var(--dewix-border-width-thin)] border-border",
    vertical: "gap-1 border-r border-[length:var(--dewix-border-width-thin)] border-border"
  },
  soft: {
    horizontal: "gap-1",
    vertical: "gap-1"
  },
  segmented: {
    horizontal: "gap-1 rounded-dewix-md bg-surface p-1 border border-[length:var(--dewix-border-width-thin)] border-border",
    vertical: "gap-1 rounded-dewix-md bg-surface p-1 border border-[length:var(--dewix-border-width-thin)] border-border"
  }
};

export const TABS_TRIGGER_BASE_CLASSES =
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed";

export const TABS_TRIGGER_SIZE_CLASSES: Record<TabsSize, string> = {
  sm: "px-2.5 py-1.5 text-dewix-xs",
  md: "px-3.5 py-2 text-dewix-sm",
  lg: "px-4 py-2.5 text-dewix-md"
};

export const TABS_TRIGGER_VARIANT_CLASSES: Record<
  TabsVariant,
  { active: string; inactive: string }
> = {
  underline: {
    active: "text-primary font-semibold",
    inactive: "text-text-muted hover:text-text"
  },
  pills: {
    active: "rounded-full bg-primary text-primary-foreground shadow-dewix-sm",
    inactive: "rounded-full text-text-muted hover:text-text hover:bg-surface"
  },
  enclosed: {
    active:
      "rounded-t-dewix-md bg-background text-text border border-[length:var(--dewix-border-width-thin)] border-border border-b-background -mb-px",
    inactive:
      "rounded-t-dewix-md text-text-muted hover:text-text hover:bg-surface/60 border border-transparent"
  },
  soft: {
    active: "rounded-dewix-md bg-primary/12 text-primary font-semibold",
    inactive: "rounded-dewix-md text-text-muted hover:text-text hover:bg-surface"
  },
  segmented: {
    active: "rounded-dewix-sm bg-background text-text shadow-dewix-sm",
    inactive: "rounded-dewix-sm text-text-muted hover:text-text"
  }
};

export const TABS_BADGE_CLASSES =
  "inline-flex items-center justify-center rounded-full bg-surface px-1.5 py-0.5 text-dewix-xs font-medium text-text-muted border border-[length:var(--dewix-border-width-thin)] border-border";

export const TABS_CLOSE_BUTTON_CLASSES =
  "ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full text-current opacity-60 hover:opacity-100 hover:bg-[color:var(--dewix-color-surface-hover,rgba(0,0,0,0.1))] transition-opacity";

export const TABS_INDICATOR_CLASSES =
  "pointer-events-none absolute bg-primary transition-all duration-200 ease-out motion-reduce:transition-none";

export const TABS_PANEL_BASE_CLASSES =
  "flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-dewix-sm text-text";

export const TABS_PANEL_PLACEMENT_CLASSES: Record<TabsPlacement, string> = {
  top: "pt-4",
  bottom: "pb-4",
  left: "pl-4 min-w-0",
  right: "pr-4 min-w-0"
};
