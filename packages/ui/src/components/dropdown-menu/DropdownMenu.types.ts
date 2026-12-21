import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  HTMLAttributes,
  ReactElement,
  ReactNode,
  SyntheticEvent
} from "react";
import type { MenuSurfaceStyleProps } from "../../styles/styling.types.js";

export type DropdownMenuSide = "top" | "bottom" | "left" | "right";
export type DropdownMenuAlign = "start" | "center" | "end";
export type DropdownMenuPlacement =
  | DropdownMenuSide
  | `${DropdownMenuSide}-start`
  | `${DropdownMenuSide}-end`;

export type DropdownMenuSize = "sm" | "md" | "lg";
export type DropdownMenuVariant = "default" | "bordered" | "soft";
export type DropdownMenuItemVariant = "default" | "danger";
export type DropdownMenuTriggerMode = "click" | "hover";
export type DropdownMenuWidth = "auto" | "trigger" | number | string;

export interface DropdownMenuActionItemConfig {
  type?: "item";
  label: ReactNode;
  description?: ReactNode;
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

export interface DropdownMenuSeparatorConfig {
  type: "separator";
  className?: string;
}

export interface DropdownMenuLabelConfig {
  type: "label";
  label: ReactNode;
  className?: string;
}

export interface DropdownMenuGroupConfig {
  type: "group";
  label?: ReactNode;
  items: DropdownMenuItemConfig[];
  className?: string;
}

export interface DropdownMenuCheckboxItemConfig {
  type: "checkbox";
  label: ReactNode;
  description?: ReactNode;
  startIcon?: ReactNode;
  shortcut?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export interface DropdownMenuRadioOptionConfig {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  shortcut?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export interface DropdownMenuRadioGroupConfig {
  type: "radio-group";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: DropdownMenuRadioOptionConfig[];
  className?: string;
}

export interface DropdownMenuSubConfig {
  type: "sub";
  label: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  disabled?: boolean;
  openDelay?: number;
  closeDelay?: number;
  items: DropdownMenuItemConfig[];
  className?: string;
}

export type DropdownMenuItemConfig =
  | DropdownMenuActionItemConfig
  | DropdownMenuSeparatorConfig
  | DropdownMenuLabelConfig
  | DropdownMenuGroupConfig
  | DropdownMenuCheckboxItemConfig
  | DropdownMenuRadioGroupConfig
  | DropdownMenuSubConfig;

export interface DropdownMenuProps
  extends Omit<MenuSurfaceStyleProps, "width"> {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Trigger element for the simple API. */
  trigger?: ReactNode;
  /** Menu items array for the simple API. */
  items?: DropdownMenuItemConfig[];
  /** Compound children when using the compound API. */
  children?: ReactNode;
  /** Preferred Floating UI placement. Defaults to `"bottom-start"`. */
  placement?: DropdownMenuPlacement;
  /** Optional alignment override when `placement` is a base side. */
  align?: DropdownMenuAlign;
  /** Distance in pixels between trigger and menu. Defaults to `6`. */
  offset?: number;
  /** Configurable menu width (`"auto"`, `"trigger"`, number, or CSS length). */
  width?: DropdownMenuWidth;
  /** How the root menu opens. Defaults to `"click"`. */
  triggerMode?: DropdownMenuTriggerMode;
  /** Hover open delay in milliseconds. Defaults to `150`. */
  openDelay?: number;
  /** Hover close delay in milliseconds. Defaults to `150`. */
  closeDelay?: number;
  /** Whether selecting an action item closes the menu. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Prevent user-initiated closing when `true`. Defaults to `false`. */
  preventClose?: boolean;
  /** Disable opening the menu. Defaults to `false`. */
  disabled?: boolean;
  /** Size preset for menu spacing and typography. Defaults to `"md"`. */
  size?: DropdownMenuSize;
  /** Visual variant for menu container. Defaults to `"default"`. */
  variant?: DropdownMenuVariant;
  /** Class name applied to menu content. */
  className?: string;
  /** Alias class name applied to menu content. */
  contentClassName?: string;
  /** Inline style applied to menu content. */
  style?: CSSProperties;
  /** Optional stable ID for the menu content. */
  id?: string;
  /** Optional portal container target. */
  portalContainer?: HTMLElement | null;
}

export interface DropdownMenuTriggerProps {
  children: ReactElement;
}

export interface DropdownMenuContentProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DropdownMenuItemProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  children?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  shortcut?: ReactNode;
  description?: ReactNode;
  variant?: DropdownMenuItemVariant;
  disabled?: boolean;
  closeOnSelect?: boolean;
  onSelect?: (event: Event | SyntheticEvent) => void;
}

export interface DropdownMenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DropdownMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DropdownMenuSeparatorProps
  extends HTMLAttributes<HTMLDivElement> {}

export interface DropdownMenuSubProps {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
}

export interface DropdownMenuSubTriggerProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  disabled?: boolean;
}

export interface DropdownMenuSubContentProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  sideOffset?: number;
}

export interface DropdownMenuCheckboxItemProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  children: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  startIcon?: ReactNode;
  shortcut?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
}

export interface DropdownMenuRadioGroupProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface DropdownMenuRadioItemProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  children: ReactNode;
  value: string;
  shortcut?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
}
