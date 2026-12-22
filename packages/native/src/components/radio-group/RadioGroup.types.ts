import type { ReactNode } from "react";
import type {
  PressableProps,
  StyleProp,
  TextStyle,
  ViewProps,
  ViewStyle,
} from "react-native";
import type { ComponentSize, ThemeProp } from "../../utils/types";

export interface RadioGroupProps extends ViewProps {
  children: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  label?: string;
  description?: string;
  error?: boolean | string;
  disabled?: boolean;
  size?: ComponentSize;
  /** Selected color. */
  color?: string;
  theme?: ThemeProp;
}

export interface RadioItemProps
  extends Omit<PressableProps, "style" | "children"> {
  value: string;
  label?: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
