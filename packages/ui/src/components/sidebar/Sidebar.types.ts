import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";

export type SidebarVariant =
  | "default"
  | "minimal"
  | "bordered"
  | "elevated"
  | "floating"
  | "dark";

export type SidebarSize = "sm" | "md" | "lg";
export type SidebarPosition = "left" | "right";
export type SidebarBreakpoint = "sm" | "md" | "lg" | "xl";

export type SidebarStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface SidebarItem {
  id?: string;
  key?: string;
  type?: "item" | "separator" | "label";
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
  children?: SidebarItem[];
  className?: string;
}

export interface SidebarHeaderConfig {
  logo?: string | ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  render?: () => ReactNode;
  className?: string;
}

export interface SidebarProfileConfig {
  name?: string;
  email?: string;
  role?: string;
  avatarSrc?: string;
  avatarAlt?: string;
  avatarFallback?: ReactNode;
  menuItems?: DropdownMenuItemConfig[];
  onLogout?: () => void;
  logoutLabel?: string;
  render?: () => ReactNode;
  className?: string;
}

export interface SidebarProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">,
    SidebarStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Data-driven navigation items */
  items?: SidebarItem[];
  /** Controlled active item id/key/href/label */
  activeItem?: string;
  /** Uncontrolled initial active item */
  defaultActiveItem?: string;
  /** Callback when active item changes */
  onActiveChange?: (itemKey: string, item: SidebarItem) => void;

  /** Controlled collapsed state */
  collapsed?: boolean;
  /** Uncontrolled initial collapsed state */
  defaultCollapsed?: boolean;
  /** Callback when collapsed state changes */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show collapse/expand toggle button (default: true) */
  collapsible?: boolean;

  /** Side placement (default: "left") */
  position?: SidebarPosition;
  /** Visual variant (default: "default") */
  variant?: SidebarVariant;
  /** Item spacing & typography size (default: "md") */
  size?: SidebarSize;

  /** Expanded sidebar width (default: "260px") */
  width?: CSSProperties["width"];
  /** Collapsed rail width (default: "72px") */
  collapsedWidth?: CSSProperties["width"];

  /** Enable responsive mobile drawer mode (default: true) */
  responsive?: boolean;
  /** Breakpoint at which desktop sidebar is visible (default: "md") */
  mobileBreakpoint?: SidebarBreakpoint;
  /** Controlled mobile drawer open state */
  mobileOpen?: boolean;
  /** Uncontrolled initial mobile drawer open state */
  defaultMobileOpen?: boolean;
  /** Callback when mobile drawer open state changes */
  onMobileOpenChange?: (open: boolean) => void;
  /** Render built-in mobile drawer trigger button below breakpoint (default: true) */
  showMobileTrigger?: boolean;

  /** Header brand/logo config or custom ReactNode */
  header?: SidebarHeaderConfig | ReactNode;
  /** Custom footer ReactNode */
  footer?: ReactNode;
  /** Optional user profile section */
  profile?: SidebarProfileConfig;

  /** Custom expand/collapse icons */
  expandIcon?: ReactNode;
  collapseIcon?: ReactNode;

  /** Hide visual scrollbars on the scrollable navigation area while keeping scrolling functional */
  hideScrollbar?: boolean;
}
