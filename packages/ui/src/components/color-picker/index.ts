import { withTheme } from "../../theme/withTheme.js";
import { ColorPicker as ColorPickerBase } from "./ColorPicker.js";
export const ColorPicker = withTheme(ColorPickerBase, "ColorPicker");
export type {
  ColorPickerAlign,
  ColorPickerFormat,
  ColorPickerPlacement,
  ColorPickerProps,
  ColorPickerSize,
  ColorPickerStyleProps,
  ColorPickerVariant,
} from "./ColorPicker.types.js";
