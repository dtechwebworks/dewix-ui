import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type SeparatorOrientation = "horizontal" | "vertical";

export type SeparatorVariant =
  | "solid"
  | "dashed"
  | "dotted"
  | "double"
  | "gradient";

export type SeparatorLabelPosition = "start" | "center" | "end";

export type SeparatorStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "width"
  | "height"
  | "shadow"
  | "opacity"
>;

export interface SeparatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    SeparatorStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Axis orientation of the separator. Defaults to `"horizontal"`. */
  orientation?: SeparatorOrientation;
  /** Line style variant. Defaults to `"solid"`. */
  variant?: SeparatorVariant;
  /** Line thickness (defaults to `"1px"`, or `"3px"` for `"double"`). */
  thickness?: CSSProperties["borderWidth"];
  /** Explicit length along the primary axis (`width` for horizontal, `height` for vertical). */
  length?: CSSProperties["width"] | CSSProperties["height"];
  /** Outer margin spacing. */
  spacing?: CSSProperties["margin"];
  /** Optional label content (horizontal separators). */
  label?: ReactNode;
  /** Label alignment along horizontal separator. Defaults to `"center"`. */
  labelPosition?: SeparatorLabelPosition;
  /** Gap between label/icon and divider segments. Defaults to `12`. */
  labelGap?: CSSProperties["gap"];
  /** Optional icon rendered alongside `label`. */
  icon?: ReactNode;
  /** When `true` (default), hides from assistive technology (`aria-hidden="true"`). Set `false` for semantic `role="separator"`. */
  decorative?: boolean;
  /** Indents the separator from container edges. Defaults to `false`. */
  inset?: boolean;
}
