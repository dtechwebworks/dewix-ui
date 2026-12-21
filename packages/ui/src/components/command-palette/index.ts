import { withTheme } from "../../theme/withTheme.js";
import { CommandPalette as CommandPaletteBase } from "./CommandPalette.js";
export const CommandPalette = withTheme(CommandPaletteBase, "CommandPalette");
export type {
  CommandPaletteActionItem,
  CommandPaletteItem,
  CommandPaletteProps,
  CommandPaletteSeparatorItem,
  CommandPaletteSize,
  CommandPaletteStyleProps,
  CommandPaletteVariant
} from "./CommandPalette.types.js";
