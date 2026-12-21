import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  ReactNode,
  SyntheticEvent
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type { DropdownMenuWidth } from "../dropdown-menu/DropdownMenu.types.js";

export type ContextMenuVariant =
  | "default"
  | "minimal"
  | "bordered"
  | "elevated";

export type ContextMenuSize = "sm" | "md" | "lg";
export type ContextMenuTriggerMode = "context" | "click" | "both";

export interface ContextMenuPosition {
  x: number;
  y: number;
}

export type ContextMenuStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "borderStyle"
  | "radius"
  | "padding"
  | "width"
  | "minWidth"
  | "maxWidth"
  | "maxHeight"
  | "fontSize"
  | "fontWeight"
  | "lineHeight"
  | "letterSpacing"
  | "shadow"
  | "opacity"
>;

export interface ContextMenuActionItemConfig {
  type?: "item";
  id?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  shortcut?: ReactNode;
  destructive?: boolean;
  variant?: "default" | "danger" | "destructive";
  disabled?: boolean;
  closeOnSelect?: boolean;
  onSelect?: (event: Event | SyntheticEvent) => void;
  render?: () => ReactNode;
  className?: string;
}

export interface ContextMenuSeparatorConfig {
  type: "separator";
  id?: string;
  className?: string;
}

export interface ContextMenuLabelConfig {
  type: "label";
  id?: string;
  label: ReactNode;
  className?: string;
}

export interface ContextMenuGroupConfig {
  type: "group";
  id?: string;
  label?: ReactNode;
  items: ContextMenuItemConfig[];
  className?: string;
}

export interface ContextMenuCheckboxItemConfig {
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

export interface ContextMenuRadioOptionConfig {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  shortcut?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export interface ContextMenuRadioGroupConfig {
  type: "radio-group";
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: ContextMenuRadioOptionConfig[];
  className?: string;
}

export interface ContextMenuSubmenuConfig {
  type?: "sub";
  id?: string;
  label: ReactNode;
  icon?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  disabled?: boolean;
  openDelay?: number;
  closeDelay?: number;
  items?: ContextMenuItemConfig[];
  children?: ContextMenuItemConfig[];
  className?: string;
}

export type ContextMenuItemConfig =
  | ContextMenuActionItemConfig
  | ContextMenuSeparatorConfig
  | ContextMenuLabelConfig
  | ContextMenuGroupConfig
  | ContextMenuCheckboxItemConfig
  | ContextMenuRadioGroupConfig
  | ContextMenuSubmenuConfig;

export interface ContextMenuProps extends ContextMenuStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Target element(s) that trigger the context menu. */
  children: ReactNode;
  /** Data-driven menu items. This is the sole API for defining menu entries. */
  items: ContextMenuItemConfig[];
  /** Controlled open visibility. */
  open?: boolean;
  /** Uncontrolled initial open visibility. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Programmatic or initial pointer position `{ x, y }`. */
  position?: ContextMenuPosition;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean, position?: ContextMenuPosition) => void;
  /** Global callback fired when any action item is selected. */
  onSelect?: (item: ContextMenuActionItemConfig) => void;
  /** Global callback fired when any radio group value changes. */
  onValueChange?: (value: string, group: ContextMenuRadioGroupConfig) => void;
  /** Activation trigger (`"context" | "click" | "both"`). Defaults to `"context"`. */
  trigger?: ContextMenuTriggerMode;
  /** Long-press delay in ms for touch devices. Defaults to `500`. */
  longPressDelay?: number;
  /** Disable touch long-press activation. Defaults to `false`. */
  disableLongPress?: boolean;
  /** Close menu when an action item is selected. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Disable the context menu. Defaults to `false`. */
  disabled?: boolean;
  /** Visual variant. Defaults to `"default"`. */
  variant?: ContextMenuVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: ContextMenuSize;
  /** Configurable menu width. Defaults to `"auto"`. */
  menuWidth?: DropdownMenuWidth;
  /** Class name applied to the floating menu panel. */
  className?: string;
  /** Optional inline style applied to the floating menu panel. */
  style?: CSSProperties;
  /** Accessible label for the menu. */
  ariaLabel?: string;
}
