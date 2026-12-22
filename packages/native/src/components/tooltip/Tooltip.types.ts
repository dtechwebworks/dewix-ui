import type { ReactNode } from "react";
import type {
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import type {
  BoxStyleProps,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export interface TooltipProps
  extends Omit<PressableProps, "style" | "children">,
    BoxStyleProps,
    TextStyleProps {
  content: ReactNode;
  /** The trigger. Pass non-pressable content; a nested Button would swallow the tap. */
  children: ReactNode;
  placement?: "top" | "bottom";
  /** "inverted" contrasts with the current theme. */
  variant?: "inverted" | "dark" | "light";
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
