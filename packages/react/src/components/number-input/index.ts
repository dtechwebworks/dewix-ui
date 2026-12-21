import { withTheme } from "../../theme/withTheme.js";
import { NumberInput as NumberInputBase } from "./NumberInput.js";
export const NumberInput = withTheme(NumberInputBase, "NumberInput");
export type {
  NumberInputControlsPlacement,
  NumberInputProps,
  NumberInputSize,
  NumberInputStyleProps,
  NumberInputVariant,
} from "./NumberInput.types.js";
