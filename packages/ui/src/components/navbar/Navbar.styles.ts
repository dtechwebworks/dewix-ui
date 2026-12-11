import type {
  NavbarBreakpoint,
  NavbarPlacement,
  NavbarPosition,
  NavbarSize,
  NavbarVariant,
} from "./Navbar.types.js";

export const navbarRootBaseClasses = [
  "dewix-navbar",
  "w-full z-40 transition-all duration-200 motion-reduce:transition-none",
  "text-[color:var(--dewix-color-text,#0f172b)]",
].join(" ");

export const navbarPositionClasses: Record<NavbarPosition, string> = {
  static: "relative",
  sticky: "sticky top-0",
  fixed: "fixed top-0 left-0 right-0",
};

export const navbarVariantClasses: Record<NavbarVariant, string> = {
  default: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border-b border-[color:var(--dewix-color-border,#e2e8f0)]",
  ].join(" "),
  minimal: "bg-transparent border-b border-transparent",
  bordered: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "border-b-2 border-[color:var(--dewix-color-border,#e2e8f0)]",
  ].join(" "),
  elevated: [
    "bg-[color:var(--dewix-color-background,#ffffff)]",
    "shadow-md border-b border-[color:color-mix(in_srgb,var(--dewix-color-border,#e2e8f0)_50%,transparent)]",
  ].join(" "),
  transparent: [
    "bg-[color:color-mix(in_srgb,var(--dewix-color-background,#ffffff)_70%,transparent)]",
    "backdrop-blur-md",
    "border-b border-[color:color-mix(in_srgb,var(--dewix-color-border,#e2e8f0)_40%,transparent)]",
  ].join(" "),
  floating: [
    "mx-auto rounded-full",
    "bg-[color:color-mix(in_srgb,var(--dewix-color-background,#ffffff)_92%,transparent)]",
    "backdrop-blur-md",
    "border border-[color:var(--dewix-color-border,#e2e8f0)]",
    "shadow-lg",
  ].join(" "),
};

export const navbarSizeClasses: Record<NavbarSize, string> = {
  sm: "min-h-12 px-3 sm:px-4 text-xs",
  md: "min-h-16 px-4 sm:px-6 text-sm",
  lg: "min-h-20 px-5 sm:px-8 text-base",
};

export const navbarPlacementClasses: Record<NavbarPlacement, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
};

export const navbarDesktopVisibleClasses: Record<NavbarBreakpoint, string> = {
  sm: "hidden sm:flex",
  md: "hidden md:flex",
  lg: "hidden lg:flex",
  xl: "hidden xl:flex",
};

export const navbarMobileToggleClasses: Record<NavbarBreakpoint, string> = {
  sm: "inline-flex sm:hidden",
  md: "inline-flex md:hidden",
  lg: "inline-flex lg:hidden",
  xl: "inline-flex xl:hidden",
};

export const navbarItemBaseClasses = [
  "dewix-navbar-item",
  "relative inline-flex items-center gap-1.5",
  "rounded-[var(--dewix-radius-md,0.375rem)]",
  "px-3 py-1.5 font-medium whitespace-nowrap",
  "transition-colors duration-150 motion-reduce:transition-none",
  "outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#000000)] focus-visible:ring-offset-1",
].join(" ");
