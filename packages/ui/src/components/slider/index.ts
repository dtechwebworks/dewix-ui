import { withTheme } from "../../theme/withTheme.js";
import { Slider as SliderBase } from "./Slider.js";
export const Slider = withTheme(SliderBase, "Slider");
export type {
  RangeSliderProps,
  SingleSliderProps,
  SliderBaseProps,
  SliderMark,
  SliderOrientation,
  SliderProps,
  SliderSize,
  SliderStyleProps,
  SliderTooltipMode,
  SliderVariant,
} from "./Slider.types.js";
