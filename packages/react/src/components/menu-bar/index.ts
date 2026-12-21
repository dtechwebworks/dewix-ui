import { withTheme } from "../../theme/withTheme.js";
import { MenuBar as MenuBarBase } from "./MenuBar.js";
export const MenuBar = withTheme(MenuBarBase, "MenuBar");
export type {
  MenuBarActionItemConfig,
  MenuBarCheckboxItemConfig,
  MenuBarGroupConfig,
  MenuBarItemConfig,
  MenuBarLabelConfig,
  MenuBarMenuConfig,
  MenuBarProps,
  MenuBarRadioGroupConfig,
  MenuBarRadioOptionConfig,
  MenuBarSeparatorConfig,
  MenuBarSize,
  MenuBarStyleProps,
  MenuBarSubmenuConfig,
  MenuBarTriggerMode,
  MenuBarVariant
} from "./MenuBar.types.js";
