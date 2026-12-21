import { withTheme } from "../../theme/withTheme.js";
import { DropdownMenu as DropdownMenuBase } from "./DropdownMenu.js";
export const DropdownMenu = withTheme(DropdownMenuBase, "DropdownMenu");
export type {
  DropdownMenuActionItemConfig,
  DropdownMenuAlign,
  DropdownMenuCheckboxItemConfig,
  DropdownMenuGroupConfig,
  DropdownMenuItemConfig,
  DropdownMenuItemVariant,
  DropdownMenuLabelConfig,
  DropdownMenuPlacement,
  DropdownMenuProps,
  DropdownMenuRadioGroupConfig,
  DropdownMenuRadioOptionConfig,
  DropdownMenuSeparatorConfig,
  DropdownMenuSide,
  DropdownMenuSize,
  DropdownMenuSubConfig,
  DropdownMenuTriggerMode,
  DropdownMenuVariant,
  DropdownMenuWidth
} from "./DropdownMenu.types.js";
