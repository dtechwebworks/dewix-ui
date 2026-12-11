import type {
  SidebarBreakpoint,
  SidebarPosition,
  SidebarSize,
  SidebarVariant,
} from "./Sidebar.types.js";

export const sidebarRootBaseClasses = [
  "dewix-sidebar",
  "flex flex-col shrink-0 overflow-hidden",
  "transition-[width] duration-200 motion-reduce:transition-none",
  "text-[color:var(--dewix-color-text,#0f172b)]",
].join(" ");

export const sidebarVariantClasses: Record<
  SidebarVariant,
  Record<SidebarPosition, string>
> = {
  default: {
    left: "bg-[color:var(--dewix-color-background,#ffffff)] border-r border-[color:var(--dewix-color-border,#e2e8f0)]",
    right:
      "bg-[color:var(--dewix-color-background,#ffffff)] border-l border-[color:var(--dewix-color-border,#e2e8f0)]",
  },
  minimal: {
    left: "bg-transparent",
    right: "bg-transparent",
  },
  bordered: {
    left: "bg-[color:var(--dewix-color-background,#ffffff)] border-r-2 border-[color:var(--dewix-color-border,#e2e8f0)]",
    right:
      "bg-[color:var(--dewix-color-background,#ffffff)] border-l-2 border-[color:var(--dewix-color-border,#e2e8f0)]",
  },
  elevated: {
    left: "bg-[color:var(--dewix-color-background,#ffffff)] shadow-lg border-r border-[color:color-mix(in_srgb,var(--dewix-color-border,#e2e8f0)_50%,transparent)]",
    right:
      "bg-[color:var(--dewix-color-background,#ffffff)] shadow-lg border-l border-[color:color-mix(in_srgb,var(--dewix-color-border,#e2e8f0)_50%,transparent)]",
  },
  floating: {
    left: "m-2 rounded-[var(--dewix-radius-xl,1rem)] bg-[color:var(--dewix-color-background,#ffffff)] border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-lg",
    right:
      "m-2 rounded-[var(--dewix-radius-xl,1rem)] bg-[color:var(--dewix-color-background,#ffffff)] border border-[color:var(--dewix-color-border,#e2e8f0)] shadow-lg",
  },
  dark: {
    left: "bg-[#0f172a] text-[#f8fafc] border-r border-[#1e293b]",
    right: "bg-[#0f172a] text-[#f8fafc] border-l border-[#1e293b]",
  },
};

export const sidebarSizeClasses: Record<SidebarSize, string> = {
  sm: "px-2 py-1.5 text-xs",
  md: "px-3 py-2 text-sm",
  lg: "px-3.5 py-2.5 text-base",
};

export const sidebarDesktopVisibleClasses: Record<SidebarBreakpoint, string> = {
  sm: "hidden sm:flex",
  md: "hidden md:flex",
  lg: "hidden lg:flex",
  xl: "hidden xl:flex",
};

export const sidebarMobileTriggerClasses: Record<SidebarBreakpoint, string> = {
  sm: "inline-flex sm:hidden",
  md: "inline-flex md:hidden",
  lg: "inline-flex lg:hidden",
  xl: "inline-flex xl:hidden",
};

export const sidebarItemBaseClasses = [
  "dewix-sidebar-item",
  "group relative flex w-full items-center gap-2.5",
  "rounded-[var(--dewix-radius-md,0.5rem)]",
  "font-medium no-underline",
  "transition-colors duration-150 motion-reduce:transition-none",
  "outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] focus-visible:ring-offset-1",
].join(" ");

export const sidebarHideScrollbarClasses =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";
