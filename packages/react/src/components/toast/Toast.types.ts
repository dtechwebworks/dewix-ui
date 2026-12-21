import type { CSSProperties, ReactNode } from "react";
import type { DewixThemeSource } from "../../styles/css-variables.js";
import type { ToastStyleProps } from "../../styles/styling.types.js";

export type ToastVariant =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ToastAnimation = "fade" | "slide" | "scale" | "none";

export type ToastEasing =
  | "ease"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "spring";

export interface ToastAction {
  /** Button label. */
  label: ReactNode;
  /** Click handler. */
  onClick: () => void;
  /** Accessible label for the action button. */
  ariaLabel?: string;
  /** Whether clicking this action also dismisses the toast. Defaults to `true`. */
  closeOnClick?: boolean;
}

export interface ToastOptions extends ToastStyleProps {
  /** Optional custom ID (auto-generated if omitted). */
  id?: string;
  /** Semantic variant. Defaults to `"default"`. */
  variant?: ToastVariant;
  /** Toast heading/title. */
  title?: ReactNode;
  /** Secondary description text. */
  description?: ReactNode;
  /** Custom body content. */
  content?: ReactNode;
  /** Leading icon (alias of `icon`). */
  startIcon?: ReactNode;
  /** Custom icon overriding the variant icon. */
  icon?: ReactNode;
  /** Auto-dismiss duration in ms (`0` = persistent). */
  duration?: number;
  /** Show close button. Defaults to provider `closable` (`true`). */
  closable?: boolean;
  /** Primary action button. */
  action?: ToastAction;
  /** Secondary action button. */
  secondaryAction?: ToastAction;
  /** Callback invoked when the toast is dismissed. */
  onClose?: () => void;
  /** Optional custom DEWIX theme overriding provider/inherited themes for this toast. */
  theme?: DewixThemeSource;
  /** Custom class name applied to the toast card. */
  className?: string;
  /** Custom inline style applied to the toast card. */
  style?: CSSProperties;
}

export interface ToastPromiseMessages<T> {
  /** Message or options shown while the promise is pending. */
  loading: ReactNode | ToastOptions;
  /** Message/options or factory invoked when the promise resolves. */
  success: ReactNode | ((data: T) => ReactNode | ToastOptions);
  /** Message/options or factory invoked when the promise rejects. */
  error: ReactNode | ((error: unknown) => ReactNode | ToastOptions);
}

export interface ToastProps extends ToastStyleProps {
  /** Controlled visibility for declarative usage. */
  open?: boolean;
  /** Initial uncontrolled visibility for declarative usage. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when the toast is closed. */
  onClose?: () => void;
  /** Semantic variant. Defaults to `"default"`. */
  variant?: ToastVariant;
  /** Toast title. */
  title?: ReactNode;
  /** Toast description. */
  description?: ReactNode;
  /** Custom children content. */
  children?: ReactNode;
  /** Custom content alias. */
  content?: ReactNode;
  /** Leading icon. */
  startIcon?: ReactNode;
  /** Custom icon overriding the default variant icon. */
  icon?: ReactNode;
  /** Whether to show a close button. Defaults to `true`. */
  closable?: boolean;
  /** Auto-dismiss duration in ms (`0` = persistent). Defaults to `0` for standalone declarative Toast. */
  duration?: number;
  /** Pause auto-dismiss timer on pointer hover. Defaults to `true`. */
  pauseOnHover?: boolean;
  /** Pause auto-dismiss timer while focused. Defaults to `true`. */
  pauseOnFocus?: boolean;
  /** Primary action button. */
  action?: ToastAction;
  /** Secondary action button. */
  secondaryAction?: ToastAction;
  /** Enter/exit animation preset. Defaults to `"slide"`. */
  animation?: ToastAnimation;
  /** Enter/exit animation duration in ms. Defaults to `200`. */
  animationDuration?: number;
  /** CSS easing preset. Defaults to `"ease-out"`. */
  easing?: ToastEasing;
  /** Position hint used for directional slide animations. Defaults to `"bottom-right"`. */
  position?: ToastPosition;
  /** Optional custom DEWIX theme for this standalone Toast. */
  theme?: DewixThemeSource;
  /** Class name applied to the toast card. */
  className?: string;
  /** Inline style applied to the toast card. */
  style?: CSSProperties;
  /** Optional stable ID. */
  id?: string;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Viewport corner/edge where toasts appear. Defaults to `"bottom-right"`. */
  position?: ToastPosition;
  /** Maximum number of simultaneously visible toasts (excess are queued). Defaults to `5`. */
  maxVisible?: number;
  /** Default auto-dismiss duration in ms (`0` = persistent). Defaults to `5000`. */
  defaultDuration?: number;
  /** Default close button visibility. Defaults to `true`. */
  closable?: boolean;
  /** Pause timers on pointer hover. Defaults to `true`. */
  pauseOnHover?: boolean;
  /** Pause timers while a toast or its controls have focus. Defaults to `true`. */
  pauseOnFocus?: boolean;
  /** Enter/exit animation preset. Defaults to `"slide"`. */
  animation?: ToastAnimation;
  /** Enter/exit animation duration in ms. Defaults to `200`. */
  animationDuration?: number;
  /** CSS easing preset. Defaults to `"ease-out"`. */
  easing?: ToastEasing;
  /** Custom class name applied to the toast viewport container. */
  containerClassName?: string;
  /** Custom inline style applied to the toast viewport container. */
  containerStyle?: CSSProperties;
  /** Optional custom DEWIX theme applied to all toasts in this provider. */
  theme?: DewixThemeSource;
  /** Optional portal target container. */
  portalContainer?: HTMLElement | null;
}

export interface ToastContextValue {
  /** Show a toast from an options object or message. Returns the toast ID. */
  show: (options: ToastOptions | ReactNode) => string;
  /** Show a success toast. */
  success: (
    message: ReactNode,
    options?: Omit<ToastOptions, "variant">
  ) => string;
  /** Show an error toast. */
  error: (
    message: ReactNode,
    options?: Omit<ToastOptions, "variant">
  ) => string;
  /** Show a warning toast. */
  warning: (
    message: ReactNode,
    options?: Omit<ToastOptions, "variant">
  ) => string;
  /** Show an info toast. */
  info: (
    message: ReactNode,
    options?: Omit<ToastOptions, "variant">
  ) => string;
  /** Show a loading toast (persistent by default until updated or dismissed). */
  loading: (
    message: ReactNode,
    options?: Omit<ToastOptions, "variant">
  ) => string;
  /** Update an existing toast by ID. */
  update: (id: string, options: ToastOptions) => void;
  /** Dismiss a specific toast by ID, or the most recent toast if omitted. */
  dismiss: (id?: string) => void;
  /** Dismiss all visible and queued toasts. */
  dismissAll: () => void;
  /** Bind a promise to a loading toast that updates on resolve/reject. Returns the original promise. */
  promise: <T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options?: Omit<ToastOptions, "variant">
  ) => Promise<T>;
}
