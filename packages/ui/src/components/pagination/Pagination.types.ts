import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type PaginationVariant =
  | "default"
  | "outlined"
  | "filled"
  | "soft"
  | "minimal"
  | "rounded";

export type PaginationSize = "sm" | "md" | "lg";

export type PaginationMode = "full" | "compact" | "simple" | "minimal";

export type PaginationInfoPosition = "start" | "end" | "top" | "bottom";

export type PaginationStyleProps = Pick<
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
  | "height"
  | "shadow"
  | "opacity"
>;

export interface PaginationInfoDetails {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  start: number;
  end: number;
}

export interface PaginationProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">,
    PaginationStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Total number of items across all pages. */
  total: number;
  /** Controlled 1-based current page. */
  page?: number;
  /** Uncontrolled initial 1-based page. Defaults to `1`. */
  defaultPage?: number;
  /** Callback invoked when page changes. */
  onPageChange?: (page: number) => void;
  /** Controlled items per page. */
  pageSize?: number;
  /** Uncontrolled initial items per page. Defaults to `10`. */
  defaultPageSize?: number;
  /** Callback invoked when page size changes. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Available page-size options (renders a Select when provided and `showPageSize !== false`). */
  pageSizeOptions?: number[];
  /** Explicitly show/hide the page-size selector. */
  showPageSize?: boolean;
  /** Visual style variant. Defaults to `"default"`. */
  variant?: PaginationVariant;
  /** Size preset. Defaults to `"md"`. */
  size?: PaginationSize;
  /** Display mode (`full | compact | simple | minimal`). Defaults to `"full"`. */
  mode?: PaginationMode;
  /** Number of sibling pages around current page. Defaults to `1`. */
  siblingCount?: number;
  /** Number of boundary pages at start and end. Defaults to `1`. */
  boundaryCount?: number;
  /** Show first/last page buttons. Defaults to `false`. */
  showFirstLast?: boolean;
  /** Show previous/next page buttons. Defaults to `true`. */
  showPreviousNext?: boolean;
  /** Show numbered page buttons. Defaults to `true` (except in `simple`/`minimal` modes). */
  showPageNumbers?: boolean;
  /** Show ellipsis for skipped page ranges. Defaults to `true`. */
  showEllipsis?: boolean;
  /** Show record/page summary text. Defaults to `false`. */
  showInfo?: boolean;
  /** Placement of the summary info text. Defaults to `"start"`. */
  infoPosition?: PaginationInfoPosition;
  /** Custom summary renderer. */
  renderInfo?: (info: PaginationInfoDetails) => ReactNode;
  /** Show direct jump-to-page input. Defaults to `false`. */
  showQuickJumper?: boolean;
  /** Label for jump-to-page control. Defaults to `"Go to"`. */
  quickJumperLabel?: ReactNode;
  /** Custom icon/label for Previous button. */
  previousIcon?: ReactNode;
  /** Custom icon/label for Next button. */
  nextIcon?: ReactNode;
  /** Custom icon/label for First button. */
  firstIcon?: ReactNode;
  /** Custom icon/label for Last button. */
  lastIcon?: ReactNode;
  /** Optional custom renderer for numbered page button content. */
  renderPageButton?: (
    page: number,
    isActive: boolean,
    disabled: boolean
  ) => ReactNode;
  /** Disables all pagination controls. */
  disabled?: boolean;
  /** Shows busy state and disables navigation. */
  loading?: boolean;
  /** Prevents user changes while keeping controls visible. */
  readOnly?: boolean;
  /** Gap between pagination controls. */
  gap?: CSSProperties["gap"];
  /** Accessible label for the `<nav>` landmark. Defaults to `"Pagination"`. */
  ariaLabel?: string;
  /** Class name and style overrides for individual slots. */
  activePageClassName?: string;
  activePageStyle?: CSSProperties;
  inactivePageClassName?: string;
  inactivePageStyle?: CSSProperties;
  navButtonClassName?: string;
  navButtonStyle?: CSSProperties;
  ellipsisClassName?: string;
  ellipsisStyle?: CSSProperties;
  infoClassName?: string;
  infoStyle?: CSSProperties;
  pageSizeClassName?: string;
  pageSizeStyle?: CSSProperties;
}
