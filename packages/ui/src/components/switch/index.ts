import { withTheme } from "../../theme/withTheme.js";
import { Switch as SwitchBase } from "./Switch.js";
export const Switch = withTheme(SwitchBase, "Switch");
export type {
  SwitchColorScheme,
  SwitchLabelPlacement,
  SwitchProps,
  SwitchSize,
  SwitchVariant
} from "./Switch.types.js";
