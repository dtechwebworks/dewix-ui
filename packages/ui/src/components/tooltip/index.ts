import { withTheme } from "../../theme/withTheme.js";
import { Tooltip as TooltipBase } from "./Tooltip.js";
export const Tooltip = withTheme(TooltipBase, "Tooltip");
export type {
  TooltipAlign,
  TooltipPlacement,
  TooltipProps,
  TooltipSize,
  TooltipTrigger,
  TooltipVariant
} from "./Tooltip.types.js";
