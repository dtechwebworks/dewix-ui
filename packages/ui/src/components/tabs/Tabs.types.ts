import type { ThemeInput } from "../../theme/resolve.js";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ReactNode
} from "react";
import type { DisclosureStyleProps } from "../../styles/styling.types.js";

export type TabsOrientation = "horizontal" | "vertical";

export type TabsPlacement = "top" | "bottom" | "left" | "right";

export type TabsVariant =
  | "underline"
  | "pills"
  | "enclosed"
  | "soft"
  | "segmented";

export type TabsSize = "sm" | "md" | "lg";

export type TabsActivationMode = "automatic" | "manual";

export interface TabItem {
  /** Unique identifier for the tab. */
  value: string;
  /** Tab trigger label. */
  label: ReactNode;
  /** Tab panel content. */
  content: ReactNode;
  /** Optional icon rendered alongside the label. */
  icon?: ReactNode;
  /** Position of `icon` relative to `label`. Defaults to `"start"`. */
  iconPosition?: "start" | "end";
  /** Optional badge or count indicator. */
  badge?: ReactNode;
  /** Disables the tab trigger. */
  disabled?: boolean;
  /** Renders a close button on the tab trigger. */
  closable?: boolean;
  /** Callback invoked when the tab close button is activated. */
  onClose?: (value: string) => void;
  /** Optional class name applied to the tab trigger. */
  className?: string;
}

export interface TabsProps extends DisclosureStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Custom CSS border radius applied to the root Tabs container. */
  radius?: CSSProperties["borderRadius"];
  /** Controlled active tab value. */
  value?: string;
  /** Uncontrolled initial active tab value. */
  defaultValue?: string;
  /** Callback invoked when active tab changes. */
  onValueChange?: (value: string) => void;
  /** Declarative tab definitions for the simple API. */
  items?: TabItem[];
  /** Compound children (`Tabs.List` and `Tabs.Content`). */
  children?: ReactNode;
  /** Layout orientation. Defaults to `"horizontal"` (or `"vertical"` when `placement` is `"left"` or `"right"`). */
  orientation?: TabsOrientation;
  /** Position of the tab list relative to panels. Defaults to `"top"` (horizontal) or `"left"` (vertical). */
  placement?: TabsPlacement;
  /** Visual style variant. Defaults to `"underline"`. */
  variant?: TabsVariant;
  /** Size preset for tab triggers. Defaults to `"md"`. */
  size?: TabsSize;
  /** Whether arrow key navigation activates tabs immediately (`"automatic"`) or requires Enter/Space (`"manual"`). Defaults to `"automatic"`. */
  activationMode?: TabsActivationMode;
  /** Whether arrow navigation wraps from last to first and vice versa. Defaults to `true`. */
  loop?: boolean;
  /** Disables all tabs. Defaults to `false`. */
  disabled?: boolean;
  /** Stretches tabs equally across the available tab list width. Defaults to `false`. */
  fullWidth?: boolean;
  /** Allows horizontal/vertical scrolling when tabs overflow. Defaults to `true`. */
  scrollable?: boolean;
  /** Hides the scrollbar on scrollable tab lists while keeping scroll functionality. Defaults to `false`. */
  hideScrollbar?: boolean;
  /** Keeps inactive tab panels mounted in the DOM (hidden) to preserve state. Defaults to `false`. */
  keepMounted?: boolean;
  /** Class name applied to the root Tabs container. */
  className?: string;
  /** Class name applied to the tab list in simple mode. */
  listClassName?: string;
  /** Class name applied to tab panels in simple mode. */
  contentClassName?: string;
  /** Inline style applied to the root Tabs container. */
  style?: CSSProperties;
  /** Optional base ID for ARIA trigger/panel relationships. */
  id?: string;
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Hides the scrollbar when the tab list is scrollable. */
  hideScrollbar?: boolean;
}

export interface TabsTriggerProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** Unique value matching a `Tabs.Content` panel. */
  value: string;
  /** Trigger label content. */
  children?: ReactNode;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Optional trailing icon. */
  endIcon?: ReactNode;
  /** Optional badge/count indicator. */
  badge?: ReactNode;
  /** Disables this tab trigger. */
  disabled?: boolean;
  /** Shows a close control on the tab. */
  closable?: boolean;
  /** Callback invoked when the close control is activated. */
  onClose?: (value: string) => void;
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique value matching a `Tabs.Trigger`. */
  value: string;
  /** Panel contents. */
  children?: ReactNode;
  /** Override root `keepMounted` for this panel. */
  keepMounted?: boolean;
}
