import type { ThemeInput } from "../../theme/resolve.js";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import type { AvatarStyleProps } from "../../styles/styling.types.js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type AvatarShape = "circle" | "rounded" | "square";

export type AvatarColorScheme =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "neutral";

export type AvatarRef = HTMLSpanElement | HTMLButtonElement;

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "color">,
    AvatarStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Image URL. */
  src?: string;
  /** Accessible image description. Defaults to `name` when omitted. */
  alt?: string;
  /** Person or entity name used to generate initials and fallback label. */
  name?: string;
  /** Custom fallback ReactNode rendered when image is absent/failed and `name` is empty. */
  fallback?: ReactNode;
  /** Size scale. Defaults to `"md"`. */
  size?: AvatarSize;
  /** Shape preset. Defaults to `"circle"`. */
  shape?: AvatarShape;
  /** Semantic color scheme for fallback/initials state. Defaults to `"neutral"`. */
  colorScheme?: AvatarColorScheme;
  /** Native `<img>` loading strategy. */
  loading?: "eager" | "lazy";
  /** Makes the avatar interactive as a native `<button>` when provided. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}
