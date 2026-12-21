import { withTheme } from "../../theme/withTheme.js";
import { Drawer as DrawerBase } from "./Drawer.js";
export const Drawer = withTheme(DrawerBase, "Drawer");
export type {
  DrawerAnimation,
  DrawerBackdropAnimation,
  DrawerEasing,
  DrawerOverlayVariant,
  DrawerPosition,
  DrawerProps,
  DrawerReducedMotion,
  DrawerSize
} from "./Drawer.types.js";
