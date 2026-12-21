import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type ColorPickerFormat = "hex" | "rgb" | "rgba" | "hsl" | "hsla";
export type ColorPickerSize = "sm" | "md" | "lg";
export type ColorPickerVariant = "default" | "outline" | "filled" | "minimal";
export type ColorPickerPlacement = "top" | "bottom" | "left" | "right" | "auto";
export type ColorPickerAlign = "start" | "center" | "end";

export type ColorPickerStyleProps = Pick<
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

export interface ColorPickerProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue"
    >,
    ColorPickerStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled color string */
  value?: string;
  /** Uncontrolled initial color string (default: "#2563eb") */
  defaultValue?: string;
  /** Callback invoked when color changes */
  onChange?: (value: string) => void;
  /** Callback invoked when user finishes an interaction (drag end, preset click, input commit) */
  onChangeComplete?: (value: string) => void;

  /** Output and input format (default: "hex") */
  format?: ColorPickerFormat;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Allow clearing color to "" */
  clearable?: boolean;

  /** Show editable color text input inside popup (default: true) */
  showInput?: boolean;
  /** Show alpha/transparency slider inside popup (default: true) */
  showAlpha?: boolean;
  /** Show color value text beside the trigger swatch (default: true) */
  showPreview?: boolean;
  /** Predefined preset colors */
  presets?: string[];
  /** Allow custom saturation/hue/input selection (default: true; false shows presets only) */
  allowCustom?: boolean;

  /** Size preset */
  size?: ColorPickerSize;
  /** Visual variant */
  variant?: ColorPickerVariant;

  /** Controlled popup open state */
  open?: boolean;
  /** Uncontrolled initial popup open state */
  defaultOpen?: boolean;
  /** Callback when popup open state changes */
  onOpenChange?: (open: boolean) => void;

  /** Popup placement */
  placement?: ColorPickerPlacement;
  /** Popup alignment */
  align?: ColorPickerAlign;
  /** Gap between trigger and popup */
  offset?: number;

  /** Field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Form field name (renders hidden input) */
  name?: string;
  /** Required state */
  required?: boolean;

  /** Gap between root elements */
  gap?: CSSProperties["gap"];
  /** Class name for popup container */
  popupClassName?: string;
  /** Inline style for popup container */
  popupStyle?: CSSProperties;
}
