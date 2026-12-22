import type { ReactNode } from "react";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type {
  BoxStyleProps,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface WheelOption {
  label: string;
  value: string;
}

export interface WheelPickerProps
  extends ViewProps,
    BoxStyleProps,
    TextStyleProps {
  options: WheelOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  itemHeight?: number;
  /** Odd number of rows shown. */
  visibleCount?: number;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export interface WheelPickerGroupProps extends ViewProps, BoxStyleProps {
  children: ReactNode;
  itemHeight?: number;
  visibleCount?: number;
  theme?: ThemeProp;
}
