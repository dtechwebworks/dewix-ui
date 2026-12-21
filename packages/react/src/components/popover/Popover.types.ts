import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";
import type { FloatingSurfaceStyleProps } from "../../styles/styling.types.js";

export type PopoverPlacement = "top" | "bottom" | "left" | "right";

export type PopoverAlign = "start" | "center" | "end";

export type PopoverTriggerMode = "click" | "hover" | "focus" | "manual";

export type PopoverVariant = "default" | "bordered" | "elevated";

export type PopoverSize = "sm" | "md" | "lg";

export interface PopoverProps
  extends Omit<FloatingSurfaceStyleProps, "maxWidth"> {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Compound composition (`Popover.Trigger` and `Popover.Content`). */
  children?: ReactNode;
  /** Simple API trigger element. */
  trigger?: ReactElement;
  /** Simple API popover content. */
  content?: ReactNode;
  /** Controlled open visibility. */
  open?: boolean;
  /** Uncontrolled initial open visibility. */
  defaultOpen?: boolean;
  /** Callback invoked when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side relative to the trigger. Defaults to `"bottom"`. */
  placement?: PopoverPlacement;
  /** Alignment along the cross axis. Defaults to `"center"`. */
  align?: PopoverAlign;
  /** Interaction mode (`click`, `hover`, `focus`, `manual`). Defaults to `"click"`. */
  triggerMode?: PopoverTriggerMode;
  /** Distance in px between trigger and popover. Defaults to `8`. */
  offset?: number;
  /** Visual variant (`default`, `bordered`, `elevated`). Defaults to `"default"`. */
  variant?: PopoverVariant;
  /** Padding/typography size (`sm`, `md`, `lg`). Defaults to `"md"`. */
  size?: PopoverSize;
  /** Whether to render a directional arrow. Defaults to `false`. */
  arrow?: boolean;
  /** Close when clicking outside trigger and popover. Defaults to `true`. */
  closeOnOutsideClick?: boolean;
  /** Close when pressing Escape. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Close when clicking an interactive item inside popover content. Defaults to `false`. */
  closeOnSelect?: boolean;
  /** Enables modal focus trapping and `aria-modal="true"`. Defaults to `false`. */
  modal?: boolean;
  /** Prevents opening while leaving trigger's own disabled state untouched. */
  disabled?: boolean;
  /** Matches popover width to the trigger element width. */
  matchTriggerWidth?: boolean;
  /** Maximum width of the popover panel. Defaults to `320`. */
  maxWidth?: number | string;
  /** Class name applied to the popover content container. */
  className?: string;
  /** Optional alias class name applied to the popover content container. */
  contentClassName?: string;
  /** Optional inline style applied to the popover content container. */
  style?: CSSProperties;
  /** Optional stable ID for the popover content (`aria-controls`). */
  id?: string;
  /** Optional callback invoked before auto-focusing on open. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Optional callback invoked before restoring focus on close. */
  onCloseAutoFocus?: (event: Event) => void;
}
