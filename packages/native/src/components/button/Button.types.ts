import type { ReactNode } from "react";
import type {
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import type { Theme, ThemeMode, ThemeRadius } from "@dewix/theme";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonShape = "default" | "pill" | "square";

export interface ButtonProps
  extends Omit<PressableProps, "style" | "children"> {
  title?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  spinnerColor?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  rippleColor?: string;
  activeOpacity?: number;
  numberOfLines?: number;
  theme?: ThemeMode | Theme;
  bg?: string;
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  radius?: number | keyof ThemeRadius;
  elevation?: number;
  px?: number;
  py?: number;
  fontSize?: number;
  fontWeight?: TextStyle["fontWeight"];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}