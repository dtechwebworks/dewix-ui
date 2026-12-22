import type { ReactNode } from "react";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type { BoxStyleProps, ThemeProp } from "../../utils/types";

export type AccordionVariant = "bordered" | "separated" | "ghost";

export interface AccordionBaseProps extends ViewProps, BoxStyleProps {
  children: ReactNode;
  variant?: AccordionVariant;
  theme?: ThemeProp;
}

export type AccordionProps = AccordionBaseProps &
  (
    | {
        type?: "single";
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
      }
    | {
        type: "multiple";
        value?: string[];
        defaultValue?: string[];
        onValueChange?: (value: string[]) => void;
      }
  );

export interface AccordionItemProps extends Omit<ViewProps, "children"> {
  value: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** Replaces the chevron. It is rotated 180° when expanded. */
  triggerIcon?: ReactNode;
  disabled?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
