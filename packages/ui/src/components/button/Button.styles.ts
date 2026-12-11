import type { ButtonSize, ButtonVariant } from "./Button.types.js";

export const BUTTON_BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 font-sans font-medium whitespace-nowrap select-none transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none aria-[disabled=true]:opacity-75 aria-[disabled=true]:cursor-wait";

export const BUTTON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-dewix-sm hover:opacity-90 active:opacity-85",
  secondary:
    "bg-secondary text-secondary-foreground shadow-dewix-sm hover:opacity-90 active:opacity-85",
  outline:
    "border border-[length:var(--dewix-border-width-thin)] border-border bg-transparent text-text hover:bg-surface active:opacity-85",
  ghost:
    "bg-transparent text-text hover:bg-surface active:opacity-85",
  danger:
    "bg-danger text-danger-foreground shadow-dewix-sm hover:opacity-90 active:opacity-85"
};

export const BUTTON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-dewix-sm text-dewix-xs rounded-dewix-sm",
  md: "h-10 px-dewix-md text-dewix-sm rounded-dewix-md",
  lg: "h-12 px-dewix-lg text-dewix-md rounded-dewix-lg"
};
