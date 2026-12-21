import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type SliderOrientation = "horizontal" | "vertical";
export type SliderVariant = "default" | "filled" | "outlined" | "soft";
export type SliderSize = "sm" | "md" | "lg";
export type SliderTooltipMode = "auto" | "always" | "never";

export interface SliderMark {
  value: number;
  label?: ReactNode;
}

export type SliderStyleProps = Pick<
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
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface SliderBaseProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    SliderStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Minimum value (default: 0) */
  min?: number;
  /** Maximum value (default: 100) */
  max?: number;
  /** Step increment (default: 1) */
  step?: number;
  /** Larger step used for PageUp/PageDown (default: step * 10) */
  largeStep?: number;

  /** Slider orientation */
  orientation?: SliderOrientation;
  /** Text direction for horizontal RTL support */
  dir?: "ltr" | "rtl";

  /** Visual variant */
  variant?: SliderVariant;
  /** Size preset */
  size?: SliderSize;
  /** Stretch to full container width */
  fullWidth?: boolean;

  /** Custom track thickness */
  trackThickness?: CSSProperties["height"];
  /** Custom thumb diameter */
  thumbSize?: CSSProperties["width"];
  /** Custom track border radius */
  trackRadius?: CSSProperties["borderRadius"];
  /** Custom inactive track color */
  trackColor?: string;
  /** Custom active range fill color */
  activeTrackColor?: string;
  /** Custom thumb color */
  thumbColor?: string;

  /** Marks along the track (`true` auto-generates from step) */
  marks?: boolean | SliderMark[];
  /** Show tick dots along marks */
  showTicks?: boolean;
  /** Show min and max labels */
  showMinMax?: boolean;

  /** Tooltip visibility mode */
  tooltip?: SliderTooltipMode;
  /** Custom tooltip content renderer */
  renderTooltip?: (value: number, thumbIndex: number) => ReactNode;
  /** Format numeric value for tooltips and `aria-valuetext` */
  formatValue?: (value: number) => string;

  /** Field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Accessible names for range thumbs `[minLabel, maxLabel]` */
  thumbLabels?: [string, string];

  /** Form field name */
  name?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Required state */
  required?: boolean;

  /** Gap between root sections */
  gap?: CSSProperties["gap"];
}

export interface SingleSliderProps extends SliderBaseProps {
  range?: false;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onChangeEnd?: (value: number) => void;
}

export interface RangeSliderProps extends SliderBaseProps {
  range: true;
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  onChangeEnd?: (value: [number, number]) => void;
  /** Minimum distance between thumbs (default: 0) */
  minDistance?: number;
  /** Allow range thumbs to cross each other (default: false) */
  allowCross?: boolean;
}

export type SliderProps = SingleSliderProps | RangeSliderProps;
