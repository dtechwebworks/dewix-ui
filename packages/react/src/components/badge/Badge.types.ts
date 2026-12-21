import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { BadgeStyleProps } from "../../styles/styling.types.js";

export type BadgeVariant = "solid" | "soft" | "outline" | "subtle" | "dot";

export type BadgeColorScheme =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "neutral";

export type BadgeStatus =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "pending";

export type BadgeSize = "sm" | "md" | "lg";

export type BadgeRadius = "sm" | "md" | "lg" | "full";

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "color">,
    BadgeStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Visual variant. Defaults to `"soft"`. */
  variant?: BadgeVariant;
  /** Semantic color scheme. Overrides `status` mapping if both are supplied. */
  colorScheme?: BadgeColorScheme;
  /** Semantic status shorthand mapped to a color scheme when `colorScheme` is omitted. */
  status?: BadgeStatus;
  /** Size scale for height, padding, font size, icon, and dot dimensions. Defaults to `"md"`. */
  size?: BadgeSize;
  /** Border radius preset or custom CSS border-radius value. Defaults to `"full"`. */
  radius?: BadgeRadius | CSSProperties["borderRadius"];
  /** Optional leading icon rendered before badge content. */
  startIcon?: ReactNode;
  /** Optional trailing icon rendered after badge content. */
  endIcon?: ReactNode;
  /** Displays a status dot indicator alongside content (auto-enabled when `variant="dot"`). */
  dot?: boolean;
  /** Renders an accessible remove button when provided. */
  onRemove?: () => void;
  /** Accessible `aria-label` for the remove button. */
  removeLabel?: string;
  /** Disables the remove button and applies muted styling. */
  disabled?: boolean;
  /** Renders as a full-width flex container instead of inline-flex. */
  block?: boolean;
}
