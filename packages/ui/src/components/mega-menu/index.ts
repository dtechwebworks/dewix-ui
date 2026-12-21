import { withTheme } from "../../theme/withTheme.js";
import { MegaMenu as MegaMenuBase } from "./MegaMenu.js";
export const MegaMenu = withTheme(MegaMenuBase, "MegaMenu");
export type {
  MegaMenuAlign,
  MegaMenuCategory,
  MegaMenuFeaturedCard,
  MegaMenuFooterAction,
  MegaMenuGroup,
  MegaMenuItem,
  MegaMenuLayout,
  MegaMenuPlacement,
  MegaMenuProps,
  MegaMenuSection,
  MegaMenuSize,
  MegaMenuStyleProps,
  MegaMenuTriggerMode,
  MegaMenuVariant
} from "./MegaMenu.types.js";
