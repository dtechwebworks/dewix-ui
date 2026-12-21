import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { ProgressStyleProps } from "../../styles/styling.types.js";

export type ProgressVariant = "linear" | "circular";

export type ProgressAppearance =
  | "default"
  | "striped"
  | "animated"
  | "gradient";

export type ProgressSize = "xs" | "sm" | "md" | "lg" | "xl";

export type ProgressRadius = "none" | "sm" | "md" | "lg" | "full";

export type ProgressLayout =
  | "default"
  | "card"
  | "popup"
  | "inline"
  | "dashboard"
  | "stacked";

export type ProgressTitlePosition =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline"
  | "overlay";

export type ProgressDescriptionPosition =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline";

export type ProgressValuePosition =
  | "start"
  | "end"
  | "top"
  | "bottom"
  | "center"
  | "hidden";

export type ProgressPopupPosition =
  | "top"
  | "bottom"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface ProgressSegment {
  /** Segment value relative to `min`/`max`. */
  value: number;
  /** Custom segment fill color. */
  color?: string;
  /** Optional segment label shown in stacked legend. */
  label?: ReactNode;
}

export interface ProgressProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "title">,
    Omit<ProgressStyleProps, "radius"> {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Current progress value. Defaults to `0`. */
  value?: number;
  /** Minimum value bound. Defaults to `0`. */
  min?: number;
  /** Maximum value bound. Defaults to `100`. */
  max?: number;
  /** Progress geometry variant. Defaults to `"linear"`. */
  variant?: ProgressVariant;
  /** Visual appearance mode. Defaults to `"default"`. */
  appearance?: ProgressAppearance;
  /** Presentation layout mode. Defaults to `"default"`. */
  layout?: ProgressLayout;
  /** Size preset (`xs | sm | md | lg | xl`) or numeric pixel diameter for circular progress. Defaults to `"md"`. */
  size?: ProgressSize | number;
  /** Stroke thickness in pixels for circular progress (or overrides preset). */
  thickness?: number;
  /** Enables indeterminate loading animation and omits `aria-valuenow`. */
  indeterminate?: boolean;
  /** Disables the progress indicator visually and semantically. */
  disabled?: boolean;
  /** Track border radius preset or custom CSS value. Defaults to `"full"`. */
  radius?: ProgressRadius | CSSProperties["borderRadius"];
  /** Explicit override for track background color (takes precedence over `background`). */
  trackColor?: string;
  /** Explicit override for indicator fill/stroke color (takes precedence over `color`). */
  indicatorColor?: string;
  /** Custom CSS gradient string when `appearance="gradient"`. */
  gradient?: string;
  /** Enables striped pattern on linear indicator (auto-enabled when `appearance="striped"` or `"animated"`). */
  striped?: boolean;
  /** Transition/animation duration in milliseconds. Defaults to `300`. */
  animationDuration?: number;
  /** Spacing between label row and progress track. */
  gap?: number | string;
  /** Descriptive label rendered above/beside the progress indicator. */
  label?: ReactNode;
  /** Presentation title. */
  title?: ReactNode;
  /** Presentation description. */
  description?: ReactNode;
  /** Position of `title` relative to the progress indicator. Defaults to `"top"`. */
  titlePosition?: ProgressTitlePosition;
  /** Position of `description` relative to the progress indicator. Defaults to `"top"`. */
  descriptionPosition?: ProgressDescriptionPosition;
  /** Displays formatted percentage value when `true`. */
  showValue?: boolean;
  /** Explicit position for the formatted value text. */
  valuePosition?: ProgressValuePosition;
  /** Explicit formatted value string (e.g. `"85 GB / 100 GB"`). */
  valueLabel?: ReactNode;
  /** Custom formatter for the displayed value. */
  renderValue?: (percentage: number, value: number) => ReactNode;
  /** Optional content rendered before the track/label. */
  startContent?: ReactNode;
  /** Optional content rendered after the track/label. */
  endContent?: ReactNode;
  /** Optional footer content for card or dashboard layouts. */
  footer?: ReactNode;
  /** Optional multi-segment data for `layout="stacked"`. */
  segments?: ProgressSegment[];
  /** Shorthand to enable card surface presentation. */
  card?: boolean;
  /** Custom padding for card layout. */
  cardPadding?: CSSProperties["padding"];
  /** Custom border radius for card layout. */
  cardRadius?: CSSProperties["borderRadius"];
  /** Custom border for card layout. */
  cardBorder?: CSSProperties["border"];
  /** Custom box shadow for card layout. */
  cardShadow?: CSSProperties["boxShadow"];
  /** Custom width for card layout. */
  cardWidth?: CSSProperties["width"];
  /** Alignment hint for `layout="popup"`. */
  popupPosition?: ProgressPopupPosition;
  /** Title for `layout="popup"` (falls back to `title`). */
  popupTitle?: ReactNode;
  /** Description for `layout="popup"` (falls back to `description`). */
  popupDescription?: ReactNode;
  /** Shows a dismiss button when `layout="popup"` (or when `onDismiss` is provided). */
  dismissible?: boolean;
  /** Callback invoked when the popup dismiss button is clicked. */
  onDismiss?: () => void;
  /** Optional centered content inside circular progress. */
  children?: ReactNode;
}
