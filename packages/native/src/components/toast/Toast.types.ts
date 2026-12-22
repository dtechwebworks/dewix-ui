import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import type { ThemeProp } from "../../utils/types";

export type ToastVariant = "info" | "success" | "warning" | "error";
export type ToastPosition = "top" | "bottom";

export interface ToastOptions {
  message: string;
  title?: string;
  variant?: ToastVariant;
  position?: ToastPosition;
  /** Milliseconds; 0 keeps the toast until dismissed. */
  duration?: number;
  action?: { label: string; onPress: () => void };
}

export interface ToastProps extends ToastOptions {
  /** Set to false to animate out. */
  visible?: boolean;
  /** Called after the exit animation. */
  onDismiss: () => void;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

type ShortToast = (
  message: string,
  options?: Omit<ToastOptions, "message" | "variant">
) => string;

export interface ToastApi {
  show: (options: ToastOptions) => string;
  info: ShortToast;
  success: ShortToast;
  warning: ShortToast;
  error: ShortToast;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}
