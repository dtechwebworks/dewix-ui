import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { FloatingSurfaceStyleProps } from "../../styles/styling.types.js";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export type TooltipAlign = "start" | "center" | "end";

export type TooltipTrigger = "hover" | "click" | "focus" | "hover-focus";

export type TooltipVariant = "dark" | "light" | "auto";

export type TooltipSize = "sm" | "md" | "lg";

export interface TooltipProps
  extends Omit<FloatingSurfaceStyleProps, "maxWidth"> {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Trigger element that receives reference and ARIA props. */
  children: ReactElement;
  /** Content rendered inside the tooltip. */
  content: ReactNode;
  /** Preferred side relative to the trigger. Defaults to `"top"`. */
  placement?: TooltipPlacement;
  /** Alignment along the cross axis. Defaults to `"center"`. */
  align?: TooltipAlign;
  /** Interaction mode(s) that open/close the tooltip. Defaults to `"hover-focus"`. */
  trigger?: TooltipTrigger;
  /** Controlled open visibility. */
  open?: boolean;
  /** Uncontrolled initial open visibility. */
  defaultOpen?: boolean;
  /** Callback invoked when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Delay in ms before showing on hover. Defaults to `300`. */
  delay?: number;
  /** Delay in ms before hiding on hover leave. Defaults to `100`. */
  closeDelay?: number;
  /** Disables tooltip opening. */
  disabled?: boolean;
  /** Visual style variant (`dark`, `light`, `auto`). Defaults to `"dark"`. */
  variant?: TooltipVariant;
  /** Size scale (`sm`, `md`, `lg`). Defaults to `"md"`. */
  size?: TooltipSize;
  /** Whether to render the directional arrow. Defaults to `true`. */
  arrow?: boolean;
  /** Distance in px between trigger and tooltip. Defaults to `8`. */
  offset?: number;
  /** Maximum width of the tooltip panel. Defaults to `280`. */
  maxWidth?: number | string;
  /** Allows hovering/interacting inside the tooltip panel without closing. */
  interactive?: boolean;
  /** Optional stable ID for the tooltip element (`aria-describedby`). */
  id?: string;
  /** Optional class name applied to the tooltip content container. */
  className?: string;
  /** Optional inline style applied to the tooltip content container. */
  style?: CSSProperties;
  /** Optional callback invoked when dismissed via the Escape key. */
  onEscape?: () => void;
}
