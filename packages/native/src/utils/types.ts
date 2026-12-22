import type {
  ForwardRefExoticComponent,
  PropsWithoutRef,
  RefAttributes,
} from "react";
import type { TextStyle } from "react-native";
import type { Theme, ThemeMode, ThemeRadius } from "@dewix/theme";

/** Explicit export type: React Native's ref instance classes cannot be named in generated .d.ts files (TS2742). */
export type ForwardRefComponent<Props, Ref> = ForwardRefExoticComponent<
  PropsWithoutRef<Props> & RefAttributes<Ref>
>;

export type ThemeProp = ThemeMode | Theme;
export type ComponentSize = "sm" | "md" | "lg";
export type ToneColor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info";
export type ToneVariant = "solid" | "subtle" | "outline";

export interface BoxStyleProps {
  bg?: string;
  borderColor?: string;
  borderWidth?: number;
  radius?: number | keyof ThemeRadius;
  elevation?: number;
  px?: number;
  py?: number;
}

export interface TextStyleProps {
  color?: string;
  fontSize?: number;
  fontWeight?: TextStyle["fontWeight"];
}

/**
 * Methods called on internal refs. Declared here because `ComponentRef<typeof X>`
 * resolves to `never` in some React Native 0.89 installs.
 */
export interface InputHandle {
  focus(): void;
  blur(): void;
}

export interface ScrollHandle {
  scrollTo(options: { x?: number; y?: number; animated?: boolean }): void;
}

export interface MeasureHandle {
  measureInWindow(
    callback: (x: number, y: number, width: number, height: number) => void
  ): void;
}
