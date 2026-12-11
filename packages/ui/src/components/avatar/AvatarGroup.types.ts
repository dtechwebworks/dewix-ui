import type { HTMLAttributes, ReactNode } from "react";
import type { AvatarStyleProps } from "../../styles/styling.types.js";
import type { AvatarShape, AvatarSize } from "./Avatar.types.js";

export type AvatarGroupSpacing = "overlap" | "comfortable";

export interface AvatarGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    AvatarStyleProps {
  /** Maximum number of visible avatars before rendering a `+N` overflow indicator. */
  max?: number;
  /** Shared size applied to child `Avatar` elements without an explicit size. Defaults to `"md"`. */
  size?: AvatarSize;
  /** Shared shape applied to child `Avatar` elements without an explicit shape. Defaults to `"circle"`. */
  shape?: AvatarShape;
  /** Spacing mode between avatars. Defaults to `"overlap"`. */
  spacing?: AvatarGroupSpacing;
  children?: ReactNode;
}
