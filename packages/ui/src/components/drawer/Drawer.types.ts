import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode,
  RefObject
} from "react";
import type { ModalContainerStyleProps } from "../../styles/styling.types.js";

export type DrawerPosition = "left" | "right" | "top" | "bottom";

export type DrawerSize = "sm" | "md" | "lg" | "xl" | "full";

export type DrawerAnimation = "none" | "slide" | "fade" | "scale";

export type DrawerEasing =
  | "ease"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "spring";

export type DrawerBackdropAnimation = "none" | "fade";

export type DrawerReducedMotion = "auto" | "always" | "never";

export type DrawerOverlayVariant = "transparent" | "light" | "dark" | "blur";

export interface DrawerProps
  extends Omit<
    ModalContainerStyleProps,
    "width" | "height" | "maxWidth" | "maxHeight"
  > {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled open visibility. */
  open?: boolean;
  /** Uncontrolled initial open visibility. */
  defaultOpen?: boolean;
  /** Callback invoked when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Body content for the drawer. */
  children?: ReactNode;
  /** Optional body content alias for configuration-style usage. */
  content?: ReactNode;
  /** Optional custom body renderer. */
  renderContent?: () => ReactNode;
  /** Optional trigger element or label. */
  trigger?: ReactNode;
  /** Optional title. */
  title?: ReactNode;
  /** Optional description. */
  description?: ReactNode;
  /** Optional custom footer content. */
  footer?: ReactNode;
  /** Edge of the viewport from which the drawer enters. Defaults to `"right"`. */
  position?: DrawerPosition;
  /** Drawer width (left/right) or height (top/bottom) preset. Defaults to `"md"`. */
  size?: DrawerSize;
  /** Custom CSS width for the drawer panel (overrides `size`). */
  width?: number | string;
  /** Custom CSS height for the drawer panel (overrides `size`). */
  height?: number | string;
  /** Custom CSS maxWidth for the drawer panel. */
  maxWidth?: number | string;
  /** Custom CSS maxHeight for the drawer panel. */
  maxHeight?: number | string;
  /** Panel enter/exit animation preset. Defaults to `"slide"`. */
  animation?: DrawerAnimation;
  /** Animation duration in milliseconds. Defaults to `250`. */
  duration?: number;
  /** CSS timing function preset. Defaults to `"ease-out"`. */
  easing?: DrawerEasing;
  /** Backdrop fade animation mode. Defaults to `"fade"`. */
  backdropAnimation?: DrawerBackdropAnimation;
  /** Reduced motion policy. Defaults to `"auto"`. */
  reducedMotion?: DrawerReducedMotion;
  /** Whether to render a visible backdrop overlay. Defaults to `true`. */
  overlay?: boolean;
  /** Visual style of the backdrop overlay. Defaults to `"dark"`. */
  overlayVariant?: DrawerOverlayVariant;
  /** Custom opacity (`0` to `1`) for the backdrop overlay. */
  overlayOpacity?: number;
  /** Optional custom class name applied to the backdrop overlay. */
  overlayClassName?: string;
  /** Close when pressing Escape. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Close when clicking the backdrop overlay. Defaults to `true`. */
  closeOnOverlayClick?: boolean;
  /** Close when interacting outside the drawer panel. Defaults to `true`. */
  closeOnInteractOutside?: boolean;
  /** Show the top-right close button inside the drawer panel. Defaults to `true`. */
  showCloseButton?: boolean;
  /** Prevent all user-initiated close interactions when `true`. Defaults to `false`. */
  preventClose?: boolean;
  /** Whether the drawer traps focus and locks background scroll. Defaults to `true`. */
  modal?: boolean;
  /** Initial focus target when opened (`number` tabbable index or `RefObject`). */
  initialFocus?: number | RefObject<HTMLElement | null>;
  /** Callback invoked when drawer opens for custom focus handling. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Callback invoked when drawer closes for custom focus restoration. */
  onCloseAutoFocus?: (event: Event) => void;
  /** Callback invoked when Escape is pressed inside the drawer. */
  onEscapeKeyDown?: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  /** Callback invoked when clicking outside the drawer panel. */
  onInteractOutside?: (event: MouseEvent) => void;
  /** Class name applied to the drawer panel. */
  className?: string;
  /** Optional alias class name applied to the drawer panel. */
  contentClassName?: string;
  /** Inline styles applied to the drawer panel. */
  style?: CSSProperties;
  /** Optional stable ID for the drawer panel (`aria-controls`). */
  id?: string;
  /** Optional portal target container. */
  portalContainer?: HTMLElement | null;
}

export interface DrawerTriggerProps {
  /** Single interactive trigger element. */
  children: ReactElement;
}

export interface DrawerContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface DrawerDescriptionProps
  extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface DrawerBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerCloseProps {
  /** Custom close trigger element or button label. */
  children?: ReactNode;
}
