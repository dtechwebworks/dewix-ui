import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import type { BoxStyleProps, ThemeProp } from "../../utils/types";

export interface Step {
  title: string;
  description?: string;
  error?: boolean;
}

export interface StepperProps extends ViewProps, BoxStyleProps {
  steps: Step[];
  /** Zero-based. Use `steps.length` to mark everything completed. */
  activeStep?: number;
  defaultActiveStep?: number;
  onStepChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  tappable?: boolean;
  /** Active and completed color. */
  color?: string;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
