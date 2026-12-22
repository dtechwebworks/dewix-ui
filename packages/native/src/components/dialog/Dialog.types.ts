import type { ReactNode } from "react";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type { ButtonVariant } from "../button/Button.types";
import type {
  BoxStyleProps,
  ComponentSize,
  ThemeProp,
} from "../../utils/types";

export interface DialogProps extends Omit<ViewProps, "style">, BoxStyleProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  content?: ReactNode;
  children?: ReactNode;
  /** Replaces the confirm/cancel buttons. */
  actions?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** Does not close by itself, so async work can keep the dialog open. */
  onConfirm?: () => void;
  /** Defaults to onClose. */
  onCancel?: () => void;
  confirmVariant?: ButtonVariant;
  confirmLoading?: boolean;
  size?: ComponentSize;
  dismissOnBackdrop?: boolean;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
