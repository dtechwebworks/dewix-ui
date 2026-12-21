import type { ThemeInput } from "../../theme/resolve.js";
import type {
  CSSProperties,
  HTMLAttributes,
  MouseEvent,
  ReactNode
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";

export type DataTableVariant =
  | "default"
  | "minimal"
  | "bordered"
  | "striped"
  | "elevated";

export type DataTableDensity = "compact" | "comfortable" | "spacious";
export type DataTableSortDirection = "asc" | "desc";
export type DataTableAlign = "left" | "center" | "right";

export type DataTableStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "borderStyle"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "minWidth"
  | "maxWidth"
  | "height"
  | "maxHeight"
  | "fontSize"
  | "fontWeight"
  | "lineHeight"
  | "letterSpacing"
  | "shadow"
  | "opacity"
>;

export interface DataTableSortItem {
  id: string;
  direction: DataTableSortDirection;
}

export interface DataTableCellContext<TData> {
  row: TData;
  rowIndex: number;
  value: unknown;
  column: DataTableColumn<TData>;
  isSelected: boolean;
  isExpanded: boolean;
}

export interface DataTableColumn<TData = Record<string, unknown>> {
  id: string;
  accessorKey?: keyof TData & string;
  accessorFn?: (row: TData, rowIndex: number) => unknown;
  header: ReactNode;
  cell?: (context: DataTableCellContext<TData>) => ReactNode;
  footer?: ReactNode;
  sortable?: boolean;
  sortFn?: (a: TData, b: TData) => number;
  filterable?: boolean;
  filterFn?: (row: TData, filterValue: string, cellValue: unknown) => boolean;
  filterPlaceholder?: string;
  hidden?: boolean;
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  align?: DataTableAlign;
  sticky?: "left" | "right";
  resizable?: boolean;
  meta?: Record<string, unknown>;
}

export interface DataTableProps<TData = Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "title">,
    DataTableStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Row data array (never mutated). */
  data: TData[];
  /** Strongly-typed column definitions. */
  columns: DataTableColumn<TData>[];
  /** Stable row ID resolver. Defaults to `row.id` or row index. */
  getRowId?: (row: TData, index: number) => string;

  /** Visual variant. Defaults to `"default"`. */
  variant?: DataTableVariant;
  /** Row/cell density. Defaults to `"comfortable"`. */
  density?: DataTableDensity;
  /** Enable striped rows (also enabled by `variant="striped"`). */
  striped?: boolean;
  /** Enable hover highlight on rows. Defaults to `true`. */
  hoverable?: boolean;
  /** Enable cell borders (also enabled by `variant="bordered"`). */
  bordered?: boolean;
  /** Sticky table header when vertically scrolling. */
  stickyHeader?: boolean;
  /** Optional table caption. */
  caption?: ReactNode;
  /** Show 1-based row numbers column. */
  showRowNumbers?: boolean;

  /** Enable sorting globally for columns (unless `col.sortable === false`). */
  sortable?: boolean;
  /** Allow multi-column sorting. */
  multiSort?: boolean;
  /** Allow cycling back to unsorted state. Defaults to `true`. */
  enableUnsort?: boolean;
  /** Controlled sorting state. */
  sorting?: DataTableSortItem[];
  /** Uncontrolled initial sorting state. */
  defaultSorting?: DataTableSortItem[];
  /** Callback invoked when sorting changes. */
  onSortingChange?: (sorting: DataTableSortItem[]) => void;
  /** Skip client-side sorting (server-side mode). */
  manualSorting?: boolean;

  /** Enable global search input in toolbar. */
  filterable?: boolean;
  /** Global search input placeholder. Defaults to `"Search..."`. */
  searchPlaceholder?: string;
  /** Controlled global search query. */
  globalFilter?: string;
  /** Uncontrolled initial global search query. */
  defaultGlobalFilter?: string;
  /** Callback invoked when global search query changes. */
  onGlobalFilterChange?: (value: string) => void;
  /** Show per-column filter inputs under headers. */
  showColumnFilters?: boolean;
  /** Controlled per-column filter map. */
  columnFilters?: Record<string, string>;
  /** Uncontrolled initial per-column filter map. */
  defaultColumnFilters?: Record<string, string>;
  /** Callback invoked when per-column filters change. */
  onColumnFiltersChange?: (filters: Record<string, string>) => void;
  /** Skip client-side filtering (server-side mode). */
  manualFiltering?: boolean;

  /** Enable pagination footer. */
  pagination?: boolean;
  /** Controlled 1-based current page. */
  page?: number;
  /** Uncontrolled initial 1-based page. Defaults to `1`. */
  defaultPage?: number;
  /** Callback invoked when page changes. */
  onPageChange?: (page: number) => void;
  /** Controlled page size. */
  pageSize?: number;
  /** Uncontrolled initial page size. Defaults to `10`. */
  defaultPageSize?: number;
  /** Callback invoked when page size changes. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Page size options in Pagination. Defaults to `[10, 20, 50, 100]`. */
  pageSizeOptions?: number[];
  /** Total row count (used in server-side `manualPagination` mode). */
  totalRows?: number;
  /** Skip client-side pagination slicing (server-side mode). */
  manualPagination?: boolean;

  /** Convenience flag enabling `manualSorting`, `manualFiltering`, and `manualPagination`. */
  serverSide?: boolean;

  /** Enable row selection checkboxes. */
  selectable?: boolean;
  /** Header checkbox scope: current `"page"` or `"all"` filtered rows. Defaults to `"page"`. */
  selectAllMode?: "page" | "all";
  /** Controlled selected row IDs. */
  selectedRowIds?: string[];
  /** Uncontrolled initial selected row IDs. */
  defaultSelectedRowIds?: string[];
  /** Callback invoked when row selection changes. */
  onRowSelectionChange?: (selectedIds: string[], selectedRows: TData[]) => void;
  /** Custom bulk actions rendered in the selection bar when rows are selected. */
  bulkActions?: (selectedIds: string[], selectedRows: TData[]) => ReactNode;

  /** Show column visibility toggle menu in toolbar. */
  showColumnVisibility?: boolean;
  /** Controlled column visibility map (`colId -> visible`). */
  columnVisibility?: Record<string, boolean>;
  /** Uncontrolled initial column visibility map. */
  defaultColumnVisibility?: Record<string, boolean>;
  /** Callback invoked when column visibility changes. */
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  /** Enable column width resizing handles globally. */
  resizable?: boolean;

  /** Enable expandable rows. */
  expandable?: boolean;
  /** Controlled expanded row IDs. */
  expandedRowIds?: string[];
  /** Uncontrolled initial expanded row IDs. */
  defaultExpandedRowIds?: string[];
  /** Callback invoked when expanded row IDs change. */
  onExpandedRowIdsChange?: (expandedIds: string[]) => void;
  /** Renderer for expanded row content. */
  renderExpandedRow?: (row: TData, rowIndex: number) => ReactNode;

  /** Row click handler. */
  onRowClick?: (
    row: TData,
    rowIndex: number,
    event: MouseEvent<HTMLTableRowElement>
  ) => void;
  /** Row double-click handler. */
  onRowDoubleClick?: (
    row: TData,
    rowIndex: number,
    event: MouseEvent<HTMLTableRowElement>
  ) => void;
  /** Row actions rendered via DropdownMenu in a trailing actions column. */
  rowActions?: (row: TData, rowIndex: number) => DropdownMenuItemConfig[];

  /** Show loading state / skeleton rows. */
  loading?: boolean;
  /** Number of skeleton rows shown while loading. Defaults to `5`. */
  loadingRows?: number;
  /** Custom loading state node (replaces skeleton rows if provided). */
  loadingState?: ReactNode;
  /** Error state message or node. */
  error?: ReactNode;
  /** Optional retry callback rendered in the default error state. */
  onRetry?: () => void;
  /** Custom error state node. */
  errorState?: ReactNode;
  /** Custom empty state node. */
  emptyState?: ReactNode;
  /** Empty state text when `emptyState` is not provided. Defaults to `"No results found."`. */
  emptyMessage?: ReactNode;

  /** Custom toolbar content rendered alongside search & column controls. */
  toolbar?: ReactNode;
  /** Custom header content above the toolbar/table. */
  header?: ReactNode;
  /** Custom footer content below the table/pagination. */
  footer?: ReactNode;

  /** Optional accessible label for the table. */
  ariaLabel?: string;
  /** Optional class name for the outer container. */
  className?: string;
  /** Optional inline style for the outer container (highest precedence). */
  style?: CSSProperties;
}
