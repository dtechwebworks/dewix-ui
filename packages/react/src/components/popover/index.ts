import { withTheme } from "../../theme/withTheme.js";
import { Popover as PopoverBase } from "./Popover.js";
export const Popover = withTheme(PopoverBase, "Popover");
export type {
  PopoverAlign,
  PopoverPlacement,
  PopoverProps,
  PopoverSize,
  PopoverTriggerMode,
  PopoverVariant
} from "./Popover.types.js";
