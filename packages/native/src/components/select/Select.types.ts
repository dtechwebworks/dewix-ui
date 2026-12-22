import type { ReactNode } from "react";
import type {
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import type {
  BoxStyleProps,
  ComponentSize,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface SelectOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectBaseProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps,
    TextStyleProps {
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: boolean | string;
  size?: ComponentSize;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  renderOption?: (
    option: SelectOption,
    state: { selected: boolean }
  ) => ReactNode;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export type SelectProps = SelectBaseProps &
  (
    | {
        multiple?: false;
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
      }
    | {
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onValueChange?: (value: string[]) => void;
      }
  );
