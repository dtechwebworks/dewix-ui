import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  HTMLAttributes,
  ReactNode,
  SyntheticEvent
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type {
  DropdownMenuItemVariant,
  DropdownMenuPlacement,
  DropdownMenuVariant,
  DropdownMenuWidth
} from "../dropdown-menu/DropdownMenu.types.js";

export type MenuBarVariant =
  | "default"
  | "bordered"
  | "elevated"
  | "minimal"
  | "floating";

export type MenuBarSize = "sm" | "md" | "lg";
export type MenuBarTriggerMode = "click" | "hover";

export type MenuBarStyleProps = Pick<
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

export interface MenuBarActionItemConfig {
  type?: "item";
  id?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  shortcut?: ReactNode;
  variant?: DropdownMenuItemVariant;
  disabled?: boolean;
  closeOnSelect?: boolean;
  onSelect?: (event: Event | SyntheticEvent) => void;
  render?: () => ReactNode;
  className?: string;
}

export interface MenuBarSeparatorConfig {
  type: "separator";
  className?: string;
}

export interface MenuBarLabelConfig {
  type: "label";
  label: ReactNode;
  className?: string;
}

export interface MenuBarGroupConfig {
  type: "group";
  label?: ReactNode;
  items: MenuBarItemConfig[];
  className?: string;
}

export interface MenuBarCheckboxItemConfig {
  type: "checkbox";
  id?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  startIcon?: ReactNode;
  shortcut?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export interface MenuBarRadioOptionConfig {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  shortcut?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export interface MenuBarRadioGroupConfig {
  type: "radio-group";
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: MenuBarRadioOptionConfig[];
  className?: string;
}

export interface MenuBarSubmenuConfig {
  type?: "sub";
  id?: string;
  label: ReactNode;
  icon?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  disabled?: boolean;
  openDelay?: number;
  closeDelay?: number;
  items?: MenuBarItemConfig[];
  children?: MenuBarItemConfig[];
  className?: string;
}

export type MenuBarItemConfig =
  | MenuBarActionItemConfig
  | MenuBarSeparatorConfig
  | MenuBarLabelConfig
  | MenuBarGroupConfig
  | MenuBarCheckboxItemConfig
  | MenuBarRadioGroupConfig
  | MenuBarSubmenuConfig;

export interface MenuBarMenuConfig {
  type?: "menu";
  id?: string;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  items: MenuBarItemConfig[];
  className?: string;
}

export interface MenuBarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "onSelect">,
    MenuBarStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Data-driven menu bar items. This is the sole API for defining menus and entries. */
  items: MenuBarMenuConfig[];
  /** Controlled open menu key (`menu.id` or stringified `menu.label` or index). */
  openMenu?: string | null;
  /** Uncontrolled initial open menu key. */
  defaultOpenMenu?: string | null;
  /** Callback fired when the open menu changes. */
  onOpenChange?: (openMenu: string | null) => void;
  /** Global callback fired when any action item is selected. */
  onSelect?: (item: MenuBarActionItemConfig, menu: MenuBarMenuConfig) => void;
  /** Global callback fired when any radio group value changes. */
  onValueChange?: (
    value: string,
    group: MenuBarRadioGroupConfig,
    menu: MenuBarMenuConfig
  ) => void;
  /** How top-level menus open initially. Defaults to `"click"`. */
  triggerMode?: MenuBarTriggerMode;
  /** Visual variant of the menubar container. Defaults to `"default"`. */
  variant?: MenuBarVariant;
  /** Size preset for triggers and dropdown menus. Defaults to `"md"`. */
  size?: MenuBarSize;
  /** Preferred dropdown placement. Defaults to `"bottom-start"`. */
  placement?: DropdownMenuPlacement;
  /** Distance in pixels between trigger and dropdown. Defaults to `6`. */
  offset?: number;
  /** Whether selecting an item closes the open menu. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Disable the entire menubar. Defaults to `false`. */
  disabled?: boolean;
  /** Visual variant for the dropdown menu panels. Defaults to `"default"`. */
  menuVariant?: DropdownMenuVariant;
  /** Width configuration for dropdown menu panels. Defaults to `"auto"`. */
  menuWidth?: DropdownMenuWidth;
  /** Class name applied to dropdown menu panels. */
  contentClassName?: string;
  /** Accessible label for the menubar landmark. Defaults to `"Menu bar"`. */
  ariaLabel?: string;
  /** Optional inline style applied to the menubar container. */
  style?: CSSProperties;
}
