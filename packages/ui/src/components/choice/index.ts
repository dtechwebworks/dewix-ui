import { withTheme } from "../../theme/withTheme.js";
import { Choice as ChoiceBase } from "./Choice.js";
export const Choice = withTheme(ChoiceBase, "Choice");
export type {
  CheckboxChoiceProps,
  ChoiceProps,
  ChoiceType,
  RadioChoiceProps
} from "./Choice.types.js";
