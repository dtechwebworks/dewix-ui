import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type {
  ButtonSize,
  ButtonVariant,
} from "../button/Button.types.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";

export type NavbarVariant =
  | "default"
  | "minimal"
  | "bordered"
  | "elevated"
  | "transparent"
  | "floating";

export type NavbarSize = "sm" | "md" | "lg";
export type NavbarPosition = "static" | "sticky" | "fixed";
export type NavbarWidthMode = "full" | "container" | "custom";
export type NavbarPlacement = "start" | "center" | "end";
export type NavbarBreakpoint = "sm" | "md" | "lg" | "xl";

export type NavbarStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface NavbarItem {
  id?: string;
  key?: string;
  type?: "item" | "separator" | "label" | "group";
  label?: ReactNode;
  href?: string;
  icon?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  badge?: ReactNode;
  description?: string;
  external?: boolean;
  target?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children?: NavbarItem[];
  className?: string;
}

export interface NavbarBrand {
  name?: ReactNode;
  subtitle?: ReactNode;
  logo?: string | ReactNode;
  logoAlt?: string;
  logoWidth?: number | string;
  logoHeight?: number | string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  render?: () => ReactNode;
  className?: string;
}

export interface NavbarUserProfile {
  name?: string;
  email?: string;
  role?: string;
  status?: ReactNode;
  avatarSrc?: string;
  avatarAlt?: string;
  avatarFallback?: ReactNode;
  showName?: boolean;
  menuItems?: DropdownMenuItemConfig[];
  onLogout?: () => void;
  logoutLabel?: string;
  render?: () => ReactNode;
  className?: string;
}

export interface NavbarActionItem {
  label: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  href?: string;
  disabled?: boolean;
  loading?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface NavbarActions {
  primary?: NavbarActionItem;
  secondary?: NavbarActionItem;
  items?: ReactNode[];
  align?: "start" | "end";
  className?: string;
}

export interface NavbarProps
  extends Omit<HTMLAttributes<HTMLElement>, "color" | "width">,
    NavbarStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Brand logo/title configuration or custom element */
  brand?: NavbarBrand | ReactNode;
  /** Navigation items (supports nested children for dropdowns) */
  items?: NavbarItem[];
  /** Controlled active item id/key/href/label */
  activeItem?: string;
  /** Uncontrolled initial active item */
  defaultActiveItem?: string;
  /** Callback when active navigation item changes */
  onActiveChange?: (itemKey: string, item: NavbarItem) => void;

  /** Optional user profile / avatar section */
  profile?: NavbarUserProfile;
  /** Optional actions section */
  actions?: NavbarActions | ReactNode;

  /** Visual variant (default: "default") */
  variant?: NavbarVariant;
  /** Height & spacing size (default: "md") */
  size?: NavbarSize;
  /** Positioning mode (default: "static") */
  position?: NavbarPosition;
  /** Container width mode or explicit CSS width (default: "full") */
  width?: NavbarWidthMode | CSSProperties["width"];
  /** Horizontal alignment of main navigation items (default: "start") */
  placement?: NavbarPlacement;

  /** Enable responsive mobile menu (default: true) */
  responsive?: boolean;
  /** Breakpoint at which desktop nav appears (default: "md") */
  mobileBreakpoint?: NavbarBreakpoint;
  /** Controlled mobile menu open state */
  mobileOpen?: boolean;
  /** Uncontrolled initial mobile menu open state */
  defaultMobileOpen?: boolean;
  /** Callback when mobile menu open state changes */
  onMobileOpenChange?: (open: boolean) => void;
  /** Lock body scroll when mobile menu is open (default: true) */
  lockScrollOnMobileOpen?: boolean;
  /** Custom hamburger icon */
  hamburgerIcon?: ReactNode;
  /** Custom mobile close icon */
  closeIcon?: ReactNode;

  /** Show bottom/outer border */
  showBorder?: boolean;
  /** Show elevation shadow */
  showShadow?: boolean;

  /** Class overrides for internal sections */
  brandClassName?: string;
  navClassName?: string;
  actionsClassName?: string;
  dropdownClassName?: string;
  profileClassName?: string;
}
