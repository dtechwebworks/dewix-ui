import { withTheme } from "../../theme/withTheme.js";
import { Navbar as NavbarBase } from "./Navbar.js";
export const Navbar = withTheme(NavbarBase, "Navbar");
export type {
  NavbarActionItem,
  NavbarActions,
  NavbarBrand,
  NavbarBreakpoint,
  NavbarItem,
  NavbarPlacement,
  NavbarPosition,
  NavbarProps,
  NavbarSize,
  NavbarStyleProps,
  NavbarUserProfile,
  NavbarVariant,
  NavbarWidthMode,
} from "./Navbar.types.js";
