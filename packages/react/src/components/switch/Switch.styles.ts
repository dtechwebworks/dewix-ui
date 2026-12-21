import type {
  SwitchColorScheme,
  SwitchLabelPlacement,
  SwitchSize,
  SwitchVariant
} from "./Switch.types.js";

export const SWITCH_WRAPPER_CLASSES = "inline-flex flex-col font-sans";

export const SWITCH_ROW_LABEL_BASE_CLASSES =
  "inline-flex items-start gap-2.5 cursor-pointer select-none";

export const SWITCH_PLACEMENT_CLASSES: Record<SwitchLabelPlacement, string> = {
  right: "flex-row items-start",
  left: "flex-row-reverse items-start justify-between",
  top: "flex-col-reverse items-start gap-1.5",
  bottom: "flex-col items-start gap-1.5"
};

export const SWITCH_DISABLED_LABEL_CLASSES = "opacity-50 cursor-not-allowed";

export const SWITCH_READONLY_LABEL_CLASSES = "cursor-default";

export const SWITCH_LOADING_LABEL_CLASSES = "opacity-80 cursor-wait";

export const SWITCH_TRACK_BASE_CLASSES =
  "relative mt-0.5 inline-flex shrink-0 items-center rounded-full border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background [&_.switch-icon-checked]:hidden peer-checked:[&_.switch-icon-checked]:inline-flex [&_.switch-icon-unchecked]:inline-flex peer-checked:[&_.switch-icon-unchecked]:hidden";

export const SWITCH_TRACK_SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "h-4 w-7",
  md: "h-5 w-9",
  lg: "h-6 w-11"
};

export const SWITCH_THUMB_BASE_CLASSES =
  "switch-thumb pointer-events-none inline-flex items-center justify-center rounded-full shadow-dewix-sm transition-transform duration-150";

export const SWITCH_THUMB_SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5"
};

export const SWITCH_THUMB_TRANSLATE_ON_TRACK: Record<SwitchSize, string> = {
  sm: "[&>.switch-thumb]:translate-x-0.5 peer-checked:[&>.switch-thumb]:translate-x-3.5",
  md: "[&>.switch-thumb]:translate-x-0.5 peer-checked:[&>.switch-thumb]:translate-x-[18px]",
  lg: "[&>.switch-thumb]:translate-x-0.5 peer-checked:[&>.switch-thumb]:translate-x-[22px]"
};

export const SWITCH_ICON_SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3"
};

export const SWITCH_VARIANT_COLOR_CLASSES: Record<
  SwitchVariant,
  Record<SwitchColorScheme, string>
> = {
  solid: {
    primary:
      "border-transparent bg-border peer-checked:bg-primary [&>.switch-thumb]:bg-background [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-primary-foreground peer-checked:[&>.switch-thumb]:text-primary",
    success:
      "border-transparent bg-border peer-checked:bg-[var(--dewix-color-success)] [&>.switch-thumb]:bg-background [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-primary-foreground peer-checked:[&>.switch-thumb]:text-[var(--dewix-color-success)]",
    danger:
      "border-transparent bg-border peer-checked:bg-danger [&>.switch-thumb]:bg-background [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-danger-foreground peer-checked:[&>.switch-thumb]:text-danger",
    neutral:
      "border-transparent bg-border peer-checked:bg-secondary [&>.switch-thumb]:bg-background [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-secondary-foreground peer-checked:[&>.switch-thumb]:text-secondary"
  },
  outline: {
    primary:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-primary [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-primary peer-checked:[&>.switch-thumb]:text-primary-foreground",
    success:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-[var(--dewix-color-success)] [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-[var(--dewix-color-success)] peer-checked:[&>.switch-thumb]:text-primary-foreground",
    danger:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-danger [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-danger peer-checked:[&>.switch-thumb]:text-danger-foreground",
    neutral:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-secondary [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-secondary peer-checked:[&>.switch-thumb]:text-secondary-foreground"
  },
  soft: {
    primary:
      "border-transparent bg-surface peer-checked:bg-[color-mix(in_srgb,var(--dewix-color-primary)_18%,transparent)] [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-primary peer-checked:[&>.switch-thumb]:text-primary-foreground",
    success:
      "border-transparent bg-surface peer-checked:bg-[color-mix(in_srgb,var(--dewix-color-success)_18%,transparent)] [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-[var(--dewix-color-success)] peer-checked:[&>.switch-thumb]:text-primary-foreground",
    danger:
      "border-transparent bg-surface peer-checked:bg-[color-mix(in_srgb,var(--dewix-color-error)_18%,transparent)] [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-danger peer-checked:[&>.switch-thumb]:text-danger-foreground",
    neutral:
      "border-transparent bg-surface peer-checked:bg-[color-mix(in_srgb,var(--dewix-color-secondary)_18%,transparent)] [&>.switch-thumb]:bg-text-muted [&>.switch-thumb]:text-background peer-checked:[&>.switch-thumb]:bg-secondary peer-checked:[&>.switch-thumb]:text-secondary-foreground"
  },
  minimal: {
    primary:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-primary/40 peer-checked:bg-surface [&>.switch-thumb]:bg-border [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-primary peer-checked:[&>.switch-thumb]:text-primary-foreground",
    success:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-[var(--dewix-color-success)]/40 peer-checked:bg-surface [&>.switch-thumb]:bg-border [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-[var(--dewix-color-success)] peer-checked:[&>.switch-thumb]:text-primary-foreground",
    danger:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-danger/40 peer-checked:bg-surface [&>.switch-thumb]:bg-border [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-danger peer-checked:[&>.switch-thumb]:text-danger-foreground",
    neutral:
      "border-[length:var(--dewix-border-width-thin)] border-border bg-transparent peer-checked:border-secondary/40 peer-checked:bg-surface [&>.switch-thumb]:bg-border [&>.switch-thumb]:text-text peer-checked:[&>.switch-thumb]:bg-secondary peer-checked:[&>.switch-thumb]:text-secondary-foreground"
  }
};

export const SWITCH_TEXT_GROUP_CLASSES = "flex flex-col gap-0.5";

export const SWITCH_LABEL_TEXT_CLASSES: Record<SwitchSize, string> = {
  sm: "text-dewix-xs font-medium text-text leading-4",
  md: "text-dewix-sm font-medium text-text leading-5",
  lg: "text-dewix-md font-medium text-text leading-6"
};

export const SWITCH_DESCRIPTION_CLASSES =
  "text-dewix-xs text-text-muted leading-4";
