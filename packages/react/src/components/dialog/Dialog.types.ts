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
import type { ButtonVariant } from "../button/Button.types.js";

export type DialogSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export type DialogPlacement = "center" | "top" | "bottom";

export type DialogPosition =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type DialogAnimation =
  | "none"
  | "fade"
  | "scale"
  | "slide"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "zoom"
  | "zoom-in"
  | "zoom-out";

export type DialogEasing =
  | "ease"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "spring";

export type DialogBackdropAnimation = "none" | "fade";

export type DialogReducedMotion = "auto" | "always" | "never";

export type DialogOverlayVariant = "transparent" | "light" | "dark" | "blur";

export interface DialogConfirmConfig {
  /** Confirm button label. Defaults to `"Confirm"`. */
  label?: ReactNode;
  /** Confirm button visual variant. Defaults to `"primary"`. */
  variant?: ButtonVariant;
  /** Synchronous or asynchronous confirmation handler. Closes dialog after resolving. */
  onClick?: () => void | Promise<void>;
  /** Shows loading state and blocks closing/repeated activation while true. */
  loading?: boolean;
  /** Disables the confirm button. */
  disabled?: boolean;
}

export interface DialogCancelConfig {
  /** Cancel button label. Defaults to `"Cancel"`. */
  label?: ReactNode;
  /** Cancel button visual variant. Defaults to `"outline"`. */
  variant?: ButtonVariant;
  /** Optional callback invoked before closing. */
  onClick?: () => void;
  /** Disables the cancel button. */
  disabled?: boolean;
}

export interface DialogProps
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
  /** Body content for the dialog. */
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
  /** Optional confirm button configuration. */
  confirm?: DialogConfirmConfig;
  /** Optional cancel button configuration. */
  cancel?: DialogCancelConfig;
  /** Shorthand confirm button label. */
  confirmText?: ReactNode;
  /** Shorthand cancel button label. */
  cancelText?: ReactNode;
  /** Shorthand confirm handler (invoked when using `confirmText` or `onConfirm`). */
  onConfirm?: () => void | Promise<void>;
  /** Optional custom footer content (overrides default confirm/cancel footer). */
  footer?: ReactNode;
  /** Modal panel width preset. Defaults to `"md"`. */
  size?: DialogSize;
  /** Explicit dialog position in the viewport. Takes precedence over `placement`. Defaults to `"center"`. */
  position?: DialogPosition;
  /** Legacy vertical alignment prop (preserved for backward compatibility). */
  placement?: DialogPlacement;
  /** Panel enter/exit animation preset. Defaults to `"scale"`. */
  animation?: DialogAnimation;
  /** Animation duration in milliseconds. Defaults to `200`. */
  duration?: number;
  /** CSS timing function preset. Defaults to `"ease-out"`. */
  easing?: DialogEasing;
  /** Backdrop fade animation mode. Defaults to `"fade"`. */
  backdropAnimation?: DialogBackdropAnimation;
  /** Reduced motion policy. Defaults to `"auto"`. */
  reducedMotion?: DialogReducedMotion;
  /** Custom CSS width for the dialog panel (overrides `size` width). */
  width?: number | string;
  /** Custom CSS height for the dialog panel (overrides `size` height). */
  height?: number | string;
  /** Custom CSS maxWidth for the dialog panel. */
  maxWidth?: number | string;
  /** Custom CSS maxHeight for the dialog panel. */
  maxHeight?: number | string;
  /** Whether to render a visible backdrop overlay. Defaults to `true`. */
  overlay?: boolean;
  /** Visual style of the backdrop overlay. Defaults to `"dark"`. */
  overlayVariant?: DialogOverlayVariant;
  /** Custom opacity (`0` to `1`) for the backdrop overlay. */
  overlayOpacity?: number;
  /** Optional custom class name applied to the backdrop overlay. */
  overlayClassName?: string;
  /** Close when pressing Escape. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Close when clicking the backdrop overlay. Defaults to `true`. */
  closeOnOverlayClick?: boolean;
  /** Show the top-right close button inside the dialog panel. Defaults to `true`. */
  showCloseButton?: boolean;
  /** Close when interacting outside the dialog panel. Defaults to `true`. */
  closeOnInteractOutside?: boolean;
  /** Prevent all user-initiated close interactions when `true`. Defaults to `false`. */
  preventClose?: boolean;
  /** Dialog is always modal (`true`). */
  modal?: true;
  /** Initial focus target when opened (`number` tabbable index or `RefObject`). */
  initialFocus?: number | RefObject<HTMLElement | null>;
  /** Callback invoked when dialog opens for custom focus handling. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Callback invoked when dialog closes for custom focus restoration. */
  onCloseAutoFocus?: (event: Event) => void;
  /** Callback invoked when Escape is pressed inside the dialog. */
  onEscapeKeyDown?: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  /** Callback invoked when clicking outside the dialog panel. */
  onInteractOutside?: (event: MouseEvent) => void;
  /** Class name applied to the dialog panel. */
  className?: string;
  /** Optional alias class name applied to the dialog panel. */
  contentClassName?: string;
  /** Optional inline style applied to the dialog panel. */
  style?: CSSProperties;
  /** Optional stable ID for the dialog panel (`aria-controls`). */
  id?: string;
  /** Optional portal target container. */
  portalContainer?: HTMLElement | null;
}

export interface DialogTriggerProps {
  /** Single interactive trigger element. */
  children: ReactElement;
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface DialogDescriptionProps
  extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface DialogBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogCloseProps {
  /** Custom close trigger element or button label. */
  children?: ReactNode;
}
