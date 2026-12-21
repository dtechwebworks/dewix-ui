import type { ThemeInput } from "../../theme/resolve.js";
import type {
  AnchorHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  LiHTMLAttributes,
  ReactNode
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type BreadcrumbSeparatorType =
  | "slash"
  | "chevron"
  | "arrow"
  | "dot"
  | "greater-than";

export type BreadcrumbVariant = "default" | "pills" | "underline" | "minimal";

export type BreadcrumbSize = "sm" | "md" | "lg";

export type BreadcrumbStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "fontSize"
  | "fontWeight"
  | "width"
  | "shadow"
  | "opacity"
>;

export interface BreadcrumbItemData {
  /** Visible item label. */
  label: ReactNode;
  /** Navigation URL (renders an `<a>` when provided and not disabled/current). */
  href?: string;
  /** Click handler (renders a `<button>` when `href` is omitted and item is not current). */
  onClick?: () => void;
  /** Optional leading icon before label. */
  icon?: ReactNode;
  /** Disables interaction. */
  disabled?: boolean;
  /** Marks this item as the current page (`aria-current="page"`). */
  current?: boolean;
  /** Optional nested sub-items rendered via a dropdown trigger. */
  children?: BreadcrumbItemData[];
}

export interface BreadcrumbProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">,
    BreadcrumbStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Data-driven items array. */
  items?: BreadcrumbItemData[];
  /** Compound composition children (`Breadcrumb.List`, etc.). */
  children?: ReactNode;
  /** Built-in separator preset or custom ReactNode. Defaults to `"slash"`. */
  separator?: BreadcrumbSeparatorType | ReactNode;
  /** Visual variant. Defaults to `"default"`. */
  variant?: BreadcrumbVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: BreadcrumbSize;
  /** Gap between breadcrumb items and separators. */
  gap?: CSSProperties["gap"];
  /** Maximum number of visible items before collapsing middle items into an ellipsis dropdown. */
  maxItems?: number;
  /** Number of items to keep before the collapsed ellipsis. Defaults to `1`. */
  itemsBeforeCollapse?: number;
  /** Number of items to keep after the collapsed ellipsis (always preserves current page). Defaults to `1`. */
  itemsAfterCollapse?: number;
  /** Custom collapse trigger element/label. */
  collapseTrigger?: ReactNode;
  /** Controlled open state for the collapsed overflow dropdown. */
  collapseOpen?: boolean;
  /** Callback when collapsed overflow dropdown open state changes. */
  onCollapseOpenChange?: (open: boolean) => void;
  /** Accessible label for the `<nav>` landmark. Defaults to `"Breadcrumb"`. */
  ariaLabel?: string;
  /** Class name applied to `<ol>` list. */
  listClassName?: string;
  /** Class name applied to link/action items. */
  linkClassName?: string;
  /** Inline style applied to link/action items. */
  linkStyle?: CSSProperties;
  /** Class name applied to current item. */
  currentClassName?: string;
  /** Inline style applied to current item. */
  currentStyle?: CSSProperties;
  /** Class name applied to separators. */
  separatorClassName?: string;
  /** Inline style applied to separators. */
  separatorStyle?: CSSProperties;
  /** Class name applied to overflow trigger. */
  overflowClassName?: string;
  /** Inline style applied to overflow trigger. */
  overflowStyle?: CSSProperties;
  /** Class name applied to collapsed/nested dropdown surface. */
  dropdownClassName?: string;
  /** Inline style applied to collapsed/nested dropdown surface. */
  dropdownStyle?: CSSProperties;
}

export interface BreadcrumbListProps
  extends HTMLAttributes<HTMLOListElement> {
  children: ReactNode;
}

export interface BreadcrumbItemProps extends LiHTMLAttributes<HTMLLIElement> {
  children: ReactNode;
}

export interface BreadcrumbLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface BreadcrumbCurrentProps
  extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  icon?: ReactNode;
}

export interface BreadcrumbSeparatorProps
  extends LiHTMLAttributes<HTMLLIElement> {
  children?: ReactNode;
}
