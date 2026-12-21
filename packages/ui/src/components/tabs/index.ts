import { withTheme } from "../../theme/withTheme.js";
import { Tabs as TabsBase } from "./Tabs.js";
export const Tabs = withTheme(TabsBase, "Tabs");
export type {
  TabItem,
  TabsActivationMode,
  TabsOrientation,
  TabsPlacement,
  TabsProps,
  TabsSize,
  TabsVariant
} from "./Tabs.types.js";
