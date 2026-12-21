import type { SkeletonVariant } from "./Skeleton.types.js";

export const SKELETON_BASE_CLASSES =
  "block shrink-0 bg-border/60 border-border select-none";

export const SKELETON_VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: "w-full h-4 rounded-dewix-sm",
  circular: "w-10 h-10 rounded-full",
  avatar: "w-10 h-10 rounded-full",
  rectangular: "w-full h-24 rounded-none",
  rounded: "w-full h-24 rounded-dewix-md"
};

export const SKELETON_CARD_CONTAINER_CLASSES =
  "flex flex-col rounded-dewix-lg border border-[length:var(--dewix-border-width-thin)] border-border bg-background p-4 shadow-dewix-sm";
