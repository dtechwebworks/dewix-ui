import type {
  AvatarColorScheme,
  AvatarShape,
  AvatarSize
} from "./Avatar.types.js";
import type { AvatarGroupSpacing } from "./AvatarGroup.types.js";

export const AVATAR_BASE_CLASSES =
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden font-sans font-semibold select-none align-middle";

export const AVATAR_INTERACTIVE_CLASSES =
  "cursor-pointer border-0 p-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const AVATAR_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-dewix-xs",
  md: "h-10 w-10 text-dewix-sm",
  lg: "h-12 w-12 text-dewix-md",
  xl: "h-16 w-16 text-dewix-lg",
  "2xl": "h-20 w-20 text-xl"
};

export const AVATAR_ICON_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
  xl: "h-8 w-8",
  "2xl": "h-10 w-10"
};

export const AVATAR_SHAPE_CLASSES: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-dewix-md",
  square: "rounded-none"
};

export const AVATAR_COLOR_SCHEME_CLASSES: Record<AvatarColorScheme, string> = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-[var(--dewix-color-success)] text-primary-foreground",
  danger: "bg-danger text-danger-foreground",
  warning: "bg-[var(--dewix-color-warning)] text-primary-foreground",
  info: "bg-[var(--dewix-color-info)] text-primary-foreground",
  neutral:
    "bg-surface text-text border border-[length:var(--dewix-border-width-thin)] border-border"
};

export const AVATAR_IMAGE_CLASSES = "h-full w-full object-cover";

export const AVATAR_GROUP_BASE_CLASSES = "inline-flex items-center font-sans";

export const AVATAR_GROUP_SPACING_CLASSES: Record<AvatarGroupSpacing, string> = {
  overlap: "-space-x-2",
  comfortable: "gap-2"
};

export const AVATAR_GROUP_ITEM_RING_CLASSES = "ring-2 ring-background";

export const AVATAR_GROUP_OVERFLOW_CLASSES =
  "bg-surface text-text border border-[length:var(--dewix-border-width-thin)] border-border ring-2 ring-background";
