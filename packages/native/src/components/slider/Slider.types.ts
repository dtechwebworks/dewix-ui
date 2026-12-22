import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type { ThemeProp } from "../../utils/types";

export interface SliderProps extends Omit<ViewProps, "style"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Fires once when the finger lifts. */
  onSlidingComplete?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  trackColor?: string;
  fillColor?: string;
  thumbColor?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
