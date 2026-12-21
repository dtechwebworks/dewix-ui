import { withTheme } from "../../theme/withTheme.js";
import { ContextMenu as ContextMenuBase } from "./ContextMenu.js";
export const ContextMenu = withTheme(ContextMenuBase, "ContextMenu");
export type {
  ContextMenuActionItemConfig,
  ContextMenuCheckboxItemConfig,
  ContextMenuGroupConfig,
  ContextMenuItemConfig,
  ContextMenuLabelConfig,
  ContextMenuPosition,
  ContextMenuProps,
  ContextMenuRadioGroupConfig,
  ContextMenuRadioOptionConfig,
  ContextMenuSeparatorConfig,
  ContextMenuSize,
  ContextMenuStyleProps,
  ContextMenuSubmenuConfig,
  ContextMenuTriggerMode,
  ContextMenuVariant
} from "./ContextMenu.types.js";
