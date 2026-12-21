import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { SkeletonStyleProps } from "../../styles/styling.types.js";

export type SkeletonVariant =
  | "text"
  | "circular"
  | "rectangular"
  | "rounded"
  | "avatar";

export type SkeletonAnimation = "pulse" | "wave" | "none";

export interface SkeletonProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    SkeletonStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Placeholder geometry variant. Defaults to `"text"`. */
  variant?: SkeletonVariant;
  /** Animation mode. Defaults to `"pulse"`. */
  animation?: SkeletonAnimation;
  /** Custom animation duration (number in ms or CSS time string). Defaults to `"1.5s"`. */
  animationDuration?: string | number;
  /** CSS aspect-ratio for responsive placeholders. */
  aspectRatio?: CSSProperties["aspectRatio"];
  /** Number of text lines to render when `variant="text"`. Defaults to `1`. */
  lines?: number;
  /** Width of the last line when `lines > 1`. Defaults to `"75%"`. */
  lastLineWidth?: CSSProperties["width"];
  /** Gap between lines when `lines > 1`. Defaults to `8`. */
  lineGap?: CSSProperties["gap"];
}

export interface SkeletonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  children?: ReactNode;
  /** Optional group-level accessible loading label (sets `role="status"` and `aria-label`). */
  label?: string;
  /** Flex direction. Defaults to `"column"`. */
  direction?: "row" | "column";
  /** Gap between group items. Defaults to `12`. */
  gap?: CSSProperties["gap"];
  /** Cross-axis alignment. */
  align?: CSSProperties["alignItems"];
  /** Main-axis justification. */
  justify?: CSSProperties["justifyContent"];
  /** Enables flex-wrap when `true`. */
  wrap?: boolean;
  /** Default animation inherited by child `Skeleton`s. */
  animation?: SkeletonAnimation;
  /** Default animation duration inherited by child `Skeleton`s. */
  animationDuration?: string | number;
}

export interface SkeletonCompositionProps {
  animation?: SkeletonAnimation;
  animationDuration?: string | number;
  className?: string;
  style?: CSSProperties;
}

export interface CardSkeletonProps extends SkeletonCompositionProps {
  image?: boolean;
  imagePosition?: "top" | "left" | "right";
  imageHeight?: CSSProperties["height"];
  title?: boolean;
  description?: boolean;
  lines?: number;
  footer?: boolean;
  actions?: boolean;
  padding?: CSSProperties["padding"];
  gap?: CSSProperties["gap"];
  width?: CSSProperties["width"];
  radius?: CSSProperties["borderRadius"];
}

export interface ProfileSkeletonProps extends SkeletonCompositionProps {
  avatar?: boolean;
  avatarPosition?: "left" | "right" | "top";
  avatarSize?: number;
  title?: boolean;
  description?: boolean;
  metadata?: boolean;
  actions?: boolean;
}

export interface TableSkeletonProps extends SkeletonCompositionProps {
  rows?: number;
  columns?: number;
  header?: boolean;
  columnWidths?: Array<CSSProperties["width"]>;
  checkbox?: boolean;
  actions?: boolean;
  striped?: boolean;
}

export interface GridSkeletonProps extends SkeletonCompositionProps {
  count?: number;
  columns?: number;
  variant?: "card" | "image" | "avatar" | "rectangular";
  gap?: CSSProperties["gap"];
  aspectRatio?: CSSProperties["aspectRatio"];
}

export interface ArticleSkeletonProps extends SkeletonCompositionProps {
  coverImage?: boolean;
  title?: boolean;
  subtitle?: boolean;
  author?: boolean;
  lines?: number;
  related?: boolean;
}

export interface ProductSkeletonProps extends SkeletonCompositionProps {
  imagePosition?: "top" | "left";
  previousPrice?: boolean;
  rating?: boolean;
  action?: boolean;
}

export interface ListSkeletonProps extends SkeletonCompositionProps {
  count?: number;
  leading?: "avatar" | "thumbnail" | "none";
  description?: boolean;
  trailing?: boolean;
  gap?: CSSProperties["gap"];
}

export interface ChatMessageConfig {
  sender?: "incoming" | "outgoing";
  width?: CSSProperties["width"];
  lines?: number;
}

export interface ChatSkeletonProps extends SkeletonCompositionProps {
  count?: number;
  avatars?: boolean;
  timestamps?: boolean;
  messages?: ChatMessageConfig[];
}
