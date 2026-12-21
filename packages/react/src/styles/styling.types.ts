import type { CSSProperties } from "react";

export interface DewixStyleProps {
  color?: CSSProperties["color"];
  background?: CSSProperties["background"];
  borderColor?: CSSProperties["borderColor"];
  borderWidth?: CSSProperties["borderWidth"];
  borderStyle?: CSSProperties["borderStyle"];

  radius?: CSSProperties["borderRadius"];
  padding?: CSSProperties["padding"];
  margin?: CSSProperties["margin"];

  fontSize?: CSSProperties["fontSize"];
  fontWeight?: CSSProperties["fontWeight"];
  lineHeight?: CSSProperties["lineHeight"];
  letterSpacing?: CSSProperties["letterSpacing"];

  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  minWidth?: CSSProperties["minWidth"];
  maxWidth?: CSSProperties["maxWidth"];
  minHeight?: CSSProperties["minHeight"];
  maxHeight?: CSSProperties["maxHeight"];

  shadow?: CSSProperties["boxShadow"];
  opacity?: CSSProperties["opacity"];
}

export type ButtonStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "fontSize"
  | "fontWeight"
  | "width"
  | "height"
  | "shadow"
>;

export type FieldStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "fontSize"
  | "fontWeight"
  | "width"
  | "height"
>;

export type SelectionControlStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "width"
  | "height"
>;

export type BadgeStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "padding"
  | "fontSize"
  | "fontWeight"
>;

export type AvatarStyleProps = Pick<
  DewixStyleProps,
  "color" | "background" | "borderColor" | "radius" | "width" | "height"
>;

export type FloatingSurfaceStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "fontSize"
  | "shadow"
  | "width"
  | "maxWidth"
>;

export type ModalContainerStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "minHeight"
  | "maxHeight"
  | "shadow"
>;

export type MenuSurfaceStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "width"
  | "minWidth"
  | "maxWidth"
  | "shadow"
>;

export type DisclosureStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "padding"
  | "fontSize"
  | "fontWeight"
  | "shadow"
>;

export type ToastStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "fontSize"
  | "shadow"
  | "width"
  | "maxWidth"
>;

export type ProgressStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "shadow"
  | "opacity"
>;

export type SkeletonStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "minHeight"
  | "maxHeight"
  | "opacity"
  | "shadow"
>;
