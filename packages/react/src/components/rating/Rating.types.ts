import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type RatingPrecision = "full" | "half" | "quarter";
export type RatingSize = "sm" | "md" | "lg";
export type RatingVariant = "star" | "heart" | "circle" | "numeric";

export type RatingStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "height"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface RatingRenderIconContext {
  index: number;
  value: number;
  fillRatio: number;
  isActive: boolean;
  isHovered: boolean;
}

export interface RatingProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    RatingStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled rating value */
  value?: number;
  /** Uncontrolled initial rating value (default: 0) */
  defaultValue?: number;
  /** Callback when rating value changes */
  onChange?: (value: number) => void;
  /** Callback when hover preview value changes (`null` on mouse leave) */
  onHoverChange?: (value: number | null) => void;

  /** Maximum rating value (default: 5) */
  max?: number;
  /** Selection and display precision (default: "full") */
  precision?: RatingPrecision;
  /** Read-only display mode */
  readOnly?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Allow clicking the current value again to clear to 0 (default: false) */
  allowClear?: boolean;

  /** Size preset */
  size?: RatingSize;
  /** Visual variant */
  variant?: RatingVariant;
  /** Active/filled icon color */
  activeColor?: string;
  /** Inactive/empty icon color */
  inactiveColor?: string;
  /** Custom icon node */
  icon?: ReactNode;
  /** Custom icon renderer */
  renderIcon?: (ctx: RatingRenderIconContext) => ReactNode;

  /** Visible field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Show numeric rating value beside the icons */
  showValue?: boolean;
  /** Show review count beside the rating */
  showCount?: boolean;
  /** Review count number */
  count?: number;

  /** Form field name (renders hidden input) */
  name?: string;
  /** Gap between rating items */
  gap?: CSSProperties["gap"];
}
