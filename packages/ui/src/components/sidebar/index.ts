import { withTheme } from "../../theme/withTheme.js";
import { Sidebar as SidebarBase } from "./Sidebar.js";
export const Sidebar = withTheme(SidebarBase, "Sidebar");
export type {
  SidebarBreakpoint,
  SidebarHeaderConfig,
  SidebarItem,
  SidebarPosition,
  SidebarProfileConfig,
  SidebarProps,
  SidebarSize,
  SidebarStyleProps,
  SidebarVariant,
} from "./Sidebar.types.js";
