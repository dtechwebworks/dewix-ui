import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  HTMLAttributes,
  MouseEvent,
  ReactElement,
  ReactNode
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type MegaMenuPlacement = "top" | "bottom" | "left" | "right";
export type MegaMenuAlign = "start" | "center" | "end";
export type MegaMenuTriggerMode = "hover" | "click" | "focus" | "manual";
export type MegaMenuVariant =
  | "default"
  | "bordered"
  | "elevated"
  | "minimal"
  | "floating";
export type MegaMenuSize = "sm" | "md" | "lg";
export type MegaMenuLayout =
  | "default"
  | "multi-column"
  | "category"
  | "featured"
  | "mixed"
  | "full-width"
  | "compact";

export type MegaMenuStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "shadow"
  | "opacity"
>;

export interface MegaMenuItem {
  id?: string;
  type?: "item" | "separator" | "label";
  label?: ReactNode;
  description?: ReactNode;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  external?: boolean;
  target?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
}

export interface MegaMenuGroup {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  items: MegaMenuItem[];
  className?: string;
}

export interface MegaMenuSection {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  items?: MegaMenuItem[];
  groups?: MegaMenuGroup[];
  content?: ReactNode;
  colSpan?: number;
  className?: string;
}

export interface MegaMenuFeaturedCard {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  imageAlt?: string;
  badge?: ReactNode;
  icon?: ReactNode;
  href?: string;
  linkLabel?: ReactNode;
  external?: boolean;
  target?: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  render?: () => ReactNode;
  className?: string;
}

export interface MegaMenuCategory {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  sections?: MegaMenuSection[];
  items?: MegaMenuItem[];
  featured?: MegaMenuFeaturedCard | MegaMenuFeaturedCard[];
  content?: ReactNode;
}

export interface MegaMenuFooterAction {
  label: ReactNode;
  href?: string;
  icon?: ReactNode;
  external?: boolean;
  target?: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface MegaMenuProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "title" | "content">,
    MegaMenuStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Compound children (`MegaMenu.Trigger` / `MegaMenu.Content`) or custom panel content when `trigger` element is provided. */
  children?: ReactNode;
  /** Trigger element or activation mode (`"hover" | "click" | "focus" | "manual"`). */
  trigger?: ReactElement | MegaMenuTriggerMode;
  /** Activation mode (`"hover" | "click" | "focus" | "manual"`). Defaults to `"click"`. */
  triggerMode?: MegaMenuTriggerMode;
  /** Custom menu content when using the simple API. */
  content?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Callback invoked when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred placement side. Defaults to `"bottom"`. */
  placement?: MegaMenuPlacement;
  /** Alignment along the cross axis. Defaults to `"start"`. */
  align?: MegaMenuAlign;
  /** Close menu when an item or link is selected. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Close menu when Escape is pressed. Defaults to `true`. */
  closeOnEscape?: boolean;
  /** Close menu on outside click. Defaults to `true`. */
  closeOnOutsideClick?: boolean;
  /** Disable opening the menu. */
  disabled?: boolean;
  /** Visual variant. Defaults to `"default"`. */
  variant?: MegaMenuVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: MegaMenuSize;
  /** Layout preset. Defaults to `"default"`. */
  layout?: MegaMenuLayout;
  /** Number of grid columns for sections. */
  columns?: number;
  /** Render as a full-width viewport panel. */
  fullWidth?: boolean;
  /** Distance in px between trigger and panel. Defaults to `8`. */
  offset?: number;
  /** Hover open delay in ms. Defaults to `80`. */
  openDelay?: number;
  /** Hover close delay in ms. Defaults to `150`. */
  closeDelay?: number;
  /** Data-driven sections rendered as columns. */
  sections?: MegaMenuSection[];
  /** Flat list of navigation items (ideal for compact layout). */
  items?: MegaMenuItem[];
  /** Interactive categories for `layout="category"`. */
  categories?: MegaMenuCategory[];
  /** Controlled active category ID. */
  activeCategory?: string;
  /** Uncontrolled initial active category ID. */
  defaultActiveCategory?: string;
  /** Callback when active category changes. */
  onCategoryChange?: (categoryId: string) => void;
  /** Featured card(s) displayed alongside or below sections. */
  featured?: MegaMenuFeaturedCard | MegaMenuFeaturedCard[];
  /** Position of featured cards relative to sections. Defaults to `"right"`. */
  featuredPosition?: "left" | "right" | "bottom";
  /** Optional footer content or action links. */
  footer?: ReactNode | MegaMenuFooterAction[];
  /** Callback invoked when any item is selected. */
  onItemSelect?: (item: MegaMenuItem, event: MouseEvent<HTMLElement>) => void;
  /** Class name applied to the floating panel. */
  contentClassName?: string;
  /** Accessible label for the navigation landmark inside the menu. */
  ariaLabel?: string;
  /** Optional inline style applied to the floating panel. */
  style?: CSSProperties;
}
