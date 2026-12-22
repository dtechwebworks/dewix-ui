import type { ReactNode } from "react";
import type {
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native";
import type {
  BoxStyleProps,
  ComponentSize,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export type InputSize = ComponentSize;
export type InputVariant = "outline" | "filled" | "underline";

export interface InputProps
  extends Omit<TextInputProps, "style">,
    BoxStyleProps,
    TextStyleProps {
  label?: string;
  helperText?: string;
  errorText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  size?: InputSize;
  variant?: InputVariant;
  disabled?: boolean;
  theme?: ThemeProp;
  /** Outer wrapper (label + field + helper). */
  style?: StyleProp<ViewStyle>;
  /** The bordered field. */
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
