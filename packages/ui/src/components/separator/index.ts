import { withTheme } from "../../theme/withTheme.js";
import { Separator as SeparatorBase } from "./Separator.js";
export const Separator = withTheme(SeparatorBase, "Separator");
export type {
  SeparatorLabelPosition,
  SeparatorOrientation,
  SeparatorProps,
  SeparatorStyleProps,
  SeparatorVariant
} from "./Separator.types.js";
