import { withTheme } from "../../theme/withTheme.js";
import { RadioGroup as RadioGroupBase } from "./RadioGroup.js";
export const RadioGroup = withTheme(RadioGroupBase, "RadioGroup");
export type {
  RadioGroupOption,
  RadioGroupOrientation,
  RadioGroupProps
} from "./RadioGroup.types.js";
