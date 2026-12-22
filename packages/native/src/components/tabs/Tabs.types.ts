import type { ReactNode } from "react";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type {
  BoxStyleProps,
  TextStyleProps,
  ThemeProp,
} from "../../utils/types";

export type TabsVariant = "underline" | "pills" | "segmented";

export interface TabItem {
  value: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
  /** Rendered under the bar while this tab is active. */
  content?: ReactNode;
}

export interface TabsProps extends ViewProps, BoxStyleProps, TextStyleProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  scrollable?: boolean;
  /** Equal-width tabs. Defaults to true for segmented. Ignored when scrollable. */
  fullWidth?: boolean;
  /** `color` is the active label color. */
  indicatorColor?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
