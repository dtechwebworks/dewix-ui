import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type Ref
} from "react";
import {
  extractStyleProps,
  resolveStyleProps
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Button } from "../button/Button.js";
import { Choice } from "../choice/Choice.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import { Input } from "../input/Input.js";
import { Pagination } from "../pagination/Pagination.js";
import { Skeleton } from "../skeleton/Skeleton.js";
import {
  DATATABLE_CONTAINER_BASE_CLASSES,
  DATATABLE_DENSITY_CELL_CLASSES,
  DATATABLE_DENSITY_HEAD_CLASSES,
  DATATABLE_VARIANT_CLASSES
} from "./DataTable.styles.js";
import type {
  DataTableAlign,
  DataTableColumn,
  DataTableProps,
  DataTableSortItem
} from "./DataTable.types.js";
import {
  filterRows,
  formatCellText,
  getCellValue,
  sortRows
} from "./DataTable.utils.js";

function defaultGetRowId<TData>(row: TData, index: number): string {
  if (row && typeof row === "object" && "id" in (row as object)) {
    const idVal = (row as Record<string, unknown>).id;
    if (typeof idVal === "string" || typeof idVal === "number") {
      return String(idVal);
    }
  }
  return String(index);
}

function getAlignClass(align?: DataTableAlign): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function DataTableInner<TData = Record<string, unknown>>(
  {
    data,
    columns,
    getRowId = defaultGetRowId,

    variant = "default",
    density = "comfortable",
    striped,
    hoverable = true,
    bordered,
    stickyHeader = false,
    caption,
    showRowNumbers = false,

    sortable = false,
    multiSort = false,
    enableUnsort = true,
    sorting: controlledSorting,
    defaultSorting = [],
    onSortingChange,
    manualSorting,

    filterable = false,
    searchPlaceholder = "Search...",
    globalFilter: controlledGlobalFilter,
    defaultGlobalFilter = "",
    onGlobalFilterChange,
    showColumnFilters = false,
    columnFilters: controlledColumnFilters,
    defaultColumnFilters = {},
    onColumnFiltersChange,
    manualFiltering,

    pagination = false,
    page: controlledPage,
    defaultPage = 1,
    onPageChange,
    pageSize: controlledPageSize,
    defaultPageSize = 10,
    onPageSizeChange,
    pageSizeOptions = [10, 20, 50, 100],
    totalRows,
    manualPagination,

    serverSide = false,

    selectable = false,
    selectAllMode = "page",
    selectedRowIds: controlledSelectedIds,
    defaultSelectedRowIds = [],
    onRowSelectionChange,
    bulkActions,

    showColumnVisibility = false,
    columnVisibility: controlledColVis,
    defaultColumnVisibility,
    onColumnVisibilityChange,
    resizable = false,

    expandable = false,
    expandedRowIds: controlledExpandedIds,
    defaultExpandedRowIds = [],
    onExpandedRowIdsChange,
    renderExpandedRow,

    onRowClick,
    onRowDoubleClick,
    rowActions,

    loading = false,
    loadingRows = 5,
    loadingState,
    error,
    onRetry,
    errorState,
    emptyState,
    emptyMessage = "No results found.",

    toolbar,
    header,
    footer,

    ariaLabel,
    className,
    style,
    ...rest
  }: DataTableProps<TData>,
  ref: Ref<HTMLDivElement>
) {
  const isManualSorting = manualSorting ?? serverSide;
  const isManualFiltering = manualFiltering ?? serverSide;
  const isManualPagination = manualPagination ?? serverSide;

  const isStriped = striped ?? variant === "striped";
  const isBordered = bordered ?? variant === "bordered";

  // Sorting state
  const [uncontrolledSorting, setUncontrolledSorting] =
    useState<DataTableSortItem[]>(defaultSorting);
  const activeSorting =
    controlledSorting !== undefined ? controlledSorting : uncontrolledSorting;

  // Filtering state
  const [uncontrolledGlobalFilter, setUncontrolledGlobalFilter] = useState(
    defaultGlobalFilter
  );
  const activeGlobalFilter =
    controlledGlobalFilter !== undefined
      ? controlledGlobalFilter
      : uncontrolledGlobalFilter;

  const [uncontrolledColFilters, setUncontrolledColFilters] = useState<
    Record<string, string>
  >(defaultColumnFilters);
  const activeColFilters =
    controlledColumnFilters !== undefined
      ? controlledColumnFilters
      : uncontrolledColFilters;

  // Pagination state
  const [uncontrolledPage, setUncontrolledPage] = useState(defaultPage);
  const activePage = controlledPage !== undefined ? controlledPage : uncontrolledPage;

  const [uncontrolledPageSize, setUncontrolledPageSize] =
    useState(defaultPageSize);
  const activePageSize =
    controlledPageSize !== undefined ? controlledPageSize : uncontrolledPageSize;

  // Selection state
  const [uncontrolledSelectedIds, setUncontrolledSelectedIds] = useState<
    string[]
  >(defaultSelectedRowIds);
  const activeSelectedIds =
    controlledSelectedIds !== undefined
      ? controlledSelectedIds
      : uncontrolledSelectedIds;
  const selectedIdSet = useMemo(
    () => new Set(activeSelectedIds),
    [activeSelectedIds]
  );

  // Column visibility state
  const [uncontrolledColVis, setUncontrolledColVis] = useState<
    Record<string, boolean>
  >(() => {
    if (defaultColumnVisibility) return defaultColumnVisibility;
    const init: Record<string, boolean> = {};
    for (const c of columns) {
      init[c.id] = !c.hidden;
    }
    return init;
  });
  const activeColVis =
    controlledColVis !== undefined ? controlledColVis : uncontrolledColVis;

  // Column resize widths
  const [resizedWidths, setResizedWidths] = useState<Record<string, number>>({});
  const resizingRef = useRef<{
    colId: string;
    startX: number;
    startWidth: number;
  } | null>(null);

  // Expansion state
  const [uncontrolledExpandedIds, setUncontrolledExpandedIds] = useState<
    string[]
  >(defaultExpandedRowIds);
  const activeExpandedIds =
    controlledExpandedIds !== undefined
      ? controlledExpandedIds
      : uncontrolledExpandedIds;
  const expandedIdSet = useMemo(
    () => new Set(activeExpandedIds),
    [activeExpandedIds]
  );

  const visibleColumns = useMemo(
    () =>
      columns.filter((col) => {
        if (col.id in activeColVis) {
          return activeColVis[col.id] !== false;
        }
        return !col.hidden;
      }),
    [columns, activeColVis]
  );

  // Process rows: filter -> sort -> paginate
  const filteredData = useMemo(() => {
    if (isManualFiltering) return data;
    return filterRows(data, columns, activeGlobalFilter, activeColFilters);
  }, [data, columns, activeGlobalFilter, activeColFilters, isManualFiltering]);

  const sortedData = useMemo(() => {
    if (isManualSorting) return filteredData;
    return sortRows(filteredData, columns, activeSorting);
  }, [filteredData, columns, activeSorting, isManualSorting]);

  const totalCount = isManualPagination
    ? (totalRows ?? sortedData.length)
    : sortedData.length;

  const totalPages = Math.max(1, Math.ceil(totalCount / Math.max(1, activePageSize)));
  const clampedPage = Math.min(Math.max(1, activePage), totalPages);

  const displayRows = useMemo(() => {
    if (!pagination || isManualPagination) return sortedData;
    const start = (clampedPage - 1) * activePageSize;
    return sortedData.slice(start, start + activePageSize);
  }, [pagination, isManualPagination, sortedData, clampedPage, activePageSize]);

  // Handlers
  const updatePage = useCallback(
    (nextPage: number) => {
      if (controlledPage === undefined) {
        setUncontrolledPage(nextPage);
      }
      onPageChange?.(nextPage);
    },
    [controlledPage, onPageChange]
  );

  const updatePageSize = useCallback(
    (nextSize: number) => {
      if (controlledPageSize === undefined) {
        setUncontrolledPageSize(nextSize);
      }
      onPageSizeChange?.(nextSize);
      updatePage(1);
    },
    [controlledPageSize, onPageSizeChange, updatePage]
  );

  const handleGlobalFilterChange = (val: string) => {
    if (controlledGlobalFilter === undefined) {
      setUncontrolledGlobalFilter(val);
    }
    onGlobalFilterChange?.(val);
    if (!isManualPagination && controlledPage === undefined) {
      setUncontrolledPage(1);
    }
  };

  const handleColFilterChange = (colId: string, val: string) => {
    const next = { ...activeColFilters, [colId]: val };
    if (controlledColumnFilters === undefined) {
      setUncontrolledColFilters(next);
    }
    onColumnFiltersChange?.(next);
    if (!isManualPagination && controlledPage === undefined) {
      setUncontrolledPage(1);
    }
  };

  const clearAllFilters = () => {
    handleGlobalFilterChange("");
    if (controlledColumnFilters === undefined) {
      setUncontrolledColFilters({});
    }
    onColumnFiltersChange?.({});
  };

  const handleSortToggle = (
    col: DataTableColumn<TData>,
    isShiftClick: boolean
  ) => {
    const isColSortable = col.sortable ?? sortable;
    if (!isColSortable) return;

    const existing = activeSorting.find((s) => s.id === col.id);
    let nextSorting: DataTableSortItem[];

    if (multiSort && isShiftClick) {
      if (!existing) {
        nextSorting = [...activeSorting, { id: col.id, direction: "asc" }];
      } else if (existing.direction === "asc") {
        nextSorting = activeSorting.map((s) =>
          s.id === col.id ? { ...s, direction: "desc" } : s
        );
      } else if (enableUnsort) {
        nextSorting = activeSorting.filter((s) => s.id !== col.id);
      } else {
        nextSorting = activeSorting.map((s) =>
          s.id === col.id ? { ...s, direction: "asc" } : s
        );
      }
    } else {
      if (!existing) {
        nextSorting = [{ id: col.id, direction: "asc" }];
      } else if (existing.direction === "asc") {
        nextSorting = [{ id: col.id, direction: "desc" }];
      } else if (enableUnsort) {
        nextSorting = [];
      } else {
        nextSorting = [{ id: col.id, direction: "asc" }];
      }
    }

    if (controlledSorting === undefined) {
      setUncontrolledSorting(nextSorting);
    }
    onSortingChange?.(nextSorting);
  };

  const updateSelection = useCallback(
    (nextIds: string[]) => {
      if (controlledSelectedIds === undefined) {
        setUncontrolledSelectedIds(nextIds);
      }
      const nextSet = new Set(nextIds);
      const selectedRows = data.filter((r, i) => nextSet.has(getRowId(r, i)));
      onRowSelectionChange?.(nextIds, selectedRows);
    },
    [controlledSelectedIds, data, getRowId, onRowSelectionChange]
  );

  const scopeRows = selectAllMode === "all" ? sortedData : displayRows;
  const scopeIds = useMemo(
    () => scopeRows.map((r, i) => getRowId(r, i)),
    [scopeRows, getRowId]
  );
  const selectedScopeCount = scopeIds.filter((id) => selectedIdSet.has(id)).length;
  const allScopeSelected =
    scopeIds.length > 0 && selectedScopeCount === scopeIds.length;
  const someScopeSelected =
    selectedScopeCount > 0 && selectedScopeCount < scopeIds.length;

  const handleToggleSelectAll = (checked: boolean) => {
    if (checked) {
      const merged = Array.from(new Set([...activeSelectedIds, ...scopeIds]));
      updateSelection(merged);
    } else {
      const scopeSet = new Set(scopeIds);
      updateSelection(activeSelectedIds.filter((id) => !scopeSet.has(id)));
    }
  };

  const handleToggleRow = (rowId: string, checked: boolean) => {
    if (checked) {
      if (!selectedIdSet.has(rowId)) {
        updateSelection([...activeSelectedIds, rowId]);
      }
    } else {
      updateSelection(activeSelectedIds.filter((id) => id !== rowId));
    }
  };

  const handleToggleExpand = (rowId: string) => {
    const next = expandedIdSet.has(rowId)
      ? activeExpandedIds.filter((id) => id !== rowId)
      : [...activeExpandedIds, rowId];
    if (controlledExpandedIds === undefined) {
      setUncontrolledExpandedIds(next);
    }
    onExpandedRowIdsChange?.(next);
  };

  const handleToggleColVis = (colId: string, visible: boolean) => {
    const next = { ...activeColVis, [colId]: visible };
    if (controlledColVis === undefined) {
      setUncontrolledColVis(next);
    }
    onColumnVisibilityChange?.(next);
  };

  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      resizeCleanupRef.current?.();
      resizeCleanupRef.current = null;
    };
  }, []);

  const startResize = (
    e: ReactMouseEvent<HTMLButtonElement>,
    colId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    resizeCleanupRef.current?.();

    const th = e.currentTarget.closest("th");
    const startWidth = th ? th.getBoundingClientRect().width : 150;
    resizingRef.current = { colId, startX: e.clientX, startWidth };

    const handleMouseMove = (moveEvt: MouseEvent) => {
      if (!resizingRef.current) return;
      const delta = moveEvt.clientX - resizingRef.current.startX;
      const nextWidth = Math.max(60, resizingRef.current.startWidth + delta);
      setResizedWidths((prev) => ({
        ...prev,
        [resizingRef.current!.colId]: nextWidth
      }));
    };

    const cleanup = () => {
      resizingRef.current = null;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      resizeCleanupRef.current = null;
    };

    const handleMouseUp = () => {
      cleanup();
    };

    resizeCleanupRef.current = cleanup;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const hasActiveFilters =
    activeGlobalFilter.trim().length > 0 ||
    Object.values(activeColFilters).some((v) => v.trim().length > 0);

  const showToolbarArea =
    filterable || showColumnVisibility || Boolean(toolbar) || (selectable && activeSelectedIds.length > 0);

  const totalColumnCount =
    visibleColumns.length +
    (selectable ? 1 : 0) +
    (expandable ? 1 : 0) +
    (showRowNumbers ? 1 : 0) +
    (rowActions ? 1 : 0);

  const hasFooterRow = visibleColumns.some((c) => c.footer !== undefined);

  const { styleProps, restProps } = extractStyleProps(
    rest as Record<string, unknown>
  );
  const resolvedStyle = resolveStyleProps(styleProps, style);

  const selectedRowsData = useMemo(
    () => data.filter((r, i) => selectedIdSet.has(getRowId(r, i))),
    [data, selectedIdSet, getRowId]
  );

  const colVisItems: DropdownMenuItemConfig[] = columns.map((col) => {
    const isVis =
      col.id in activeColVis ? activeColVis[col.id] !== false : !col.hidden;
    return {
      type: "checkbox",
      label: col.header,
      checked: isVis,
      closeOnSelect: false,
      onCheckedChange: (checked) => handleToggleColVis(col.id, checked)
    };
  });

  return (
    <div
      ref={ref}
      style={resolvedStyle}
      className={cn(
        DATATABLE_CONTAINER_BASE_CLASSES,
        DATATABLE_VARIANT_CLASSES[variant],
        className
      )}
      {...restProps}
    >
      {header && (
        <div className="border-b border-[color:var(--dewix-color-border,#e2e8f0)] px-4 py-3">
          {header}
        </div>
      )}

      {showToolbarArea && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--dewix-color-border,#e2e8f0)] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {filterable && (
              <div className="w-64 max-w-full">
                <Input
                  size="sm"
                  value={activeGlobalFilter}
                  onChange={(e) => handleGlobalFilterChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search table"
                  fullWidth
                />
              </div>
            )}
            {hasActiveFilters && (
              <Button size="sm" variant="ghost" onClick={clearAllFilters}>
                Clear filters
              </Button>
            )}
            {toolbar}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectable && activeSelectedIds.length > 0 && (
              <div className="flex items-center gap-2 rounded-[var(--dewix-radius-md,0.5rem)] bg-[color:var(--dewix-color-surface,#f1f5f9)] px-3 py-1 text-xs font-medium">
                <span>{activeSelectedIds.length} selected</span>
                {bulkActions?.(activeSelectedIds, selectedRowsData)}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => updateSelection([])}
                >
                  Clear
                </Button>
              </div>
            )}

            {showColumnVisibility && (
              <DropdownMenu
                trigger={
                  <Button size="sm" variant="outline">
                    Columns
                  </Button>
                }
                items={colVisItems}
              />
            )}
          </div>
        </div>
      )}

      {error ? (
        errorState ?? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
          >
            <p className="m-0 text-sm font-medium text-[color:var(--dewix-color-error,#dc2626)]">
              {error}
            </p>
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        )
      ) : (
        <div
          className={cn(
            "w-full overflow-x-auto",
            stickyHeader && "max-h-[480px] overflow-y-auto"
          )}
        >
          <table
            aria-label={ariaLabel}
            aria-busy={loading || undefined}
            className="w-full border-collapse text-left"
          >
            {caption && (
              <caption className="px-4 py-2 text-left text-xs text-[color:var(--dewix-color-text-muted,#64748b)]">
                {caption}
              </caption>
            )}

            <thead
              className={cn(
                "bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-text-muted,#64748b)] border-b border-[color:var(--dewix-color-border,#e2e8f0)]",
                stickyHeader && "sticky top-0 z-10"
              )}
            >
              <tr>
                {expandable && (
                  <th
                    scope="col"
                    className={cn(
                      "w-10 font-semibold",
                      DATATABLE_DENSITY_HEAD_CLASSES[density],
                      isBordered &&
                        "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                    )}
                  >
                    <span className="sr-only">Expand</span>
                  </th>
                )}

                {selectable && (
                  <th
                    scope="col"
                    className={cn(
                      "w-10 font-semibold",
                      DATATABLE_DENSITY_HEAD_CLASSES[density],
                      isBordered &&
                        "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                    )}
                  >
                    <Choice
                      type="checkbox"
                      aria-label="Select all rows"
                      checked={allScopeSelected}
                      indeterminate={someScopeSelected}
                      onChange={(checked) => handleToggleSelectAll(checked)}
                    />
                  </th>
                )}

                {showRowNumbers && (
                  <th
                    scope="col"
                    className={cn(
                      "w-12 font-semibold uppercase tracking-wider",
                      DATATABLE_DENSITY_HEAD_CLASSES[density],
                      isBordered &&
                        "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                    )}
                  >
                    #
                  </th>
                )}

                {visibleColumns.map((col) => {
                  const isColSortable = col.sortable ?? sortable;
                  const sortInfo = activeSorting.find((s) => s.id === col.id);
                  const ariaSort = isColSortable
                    ? sortInfo?.direction === "asc"
                      ? "ascending"
                      : sortInfo?.direction === "desc"
                        ? "descending"
                        : "none"
                    : undefined;

                  const colWidth = resizedWidths[col.id] ?? col.width;
                  const thStyle: CSSProperties = {
                    width: colWidth,
                    minWidth: col.minWidth,
                    maxWidth: col.maxWidth
                  };

                  return (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={ariaSort}
                      style={thStyle}
                      className={cn(
                        "relative font-semibold uppercase tracking-wider select-none",
                        DATATABLE_DENSITY_HEAD_CLASSES[density],
                        getAlignClass(col.align),
                        isBordered &&
                          "border-r border-[color:var(--dewix-color-border,#e2e8f0)] last:border-r-0",
                        col.sticky === "left" &&
                          "sticky left-0 z-10 bg-[color:var(--dewix-color-surface,#f8fafc)]",
                        col.sticky === "right" &&
                          "sticky right-0 z-10 bg-[color:var(--dewix-color-surface,#f8fafc)]"
                      )}
                    >
                      {isColSortable ? (
                        <button
                          type="button"
                          onClick={(e) => handleSortToggle(col, e.shiftKey)}
                          className={cn(
                            "inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-inherit hover:text-[color:var(--dewix-color-text,#0f172a)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--dewix-color-primary,#2563eb)] rounded",
                            col.align === "right" && "flex-row-reverse"
                          )}
                        >
                          <span>{col.header}</span>
                          <span aria-hidden="true" className="text-[11px]">
                            {sortInfo?.direction === "asc"
                              ? "↑"
                              : sortInfo?.direction === "desc"
                                ? "↓"
                                : "↕"}
                          </span>
                        </button>
                      ) : (
                        col.header
                      )}

                      {(col.resizable ?? resizable) && (
                        <button
                          type="button"
                          aria-label={`Resize ${typeof col.header === "string" ? col.header : col.id} column`}
                          onMouseDown={(e) => startResize(e, col.id)}
                          className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize bg-transparent hover:bg-[color:var(--dewix-color-primary,#2563eb)]/40"
                        />
                      )}
                    </th>
                  );
                })}

                {rowActions && (
                  <th
                    scope="col"
                    className={cn(
                      "w-14 text-right font-semibold uppercase tracking-wider",
                      DATATABLE_DENSITY_HEAD_CLASSES[density]
                    )}
                  >
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>

              {showColumnFilters && (
                <tr className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-background,#ffffff)]">
                  {expandable && <th />}
                  {selectable && <th />}
                  {showRowNumbers && <th />}
                  {visibleColumns.map((col) => (
                    <th key={`filter-${col.id}`} className="px-2 py-1.5 font-normal">
                      {col.filterable !== false && (
                        <Input
                          size="sm"
                          value={activeColFilters[col.id] ?? ""}
                          onChange={(e) =>
                            handleColFilterChange(col.id, e.target.value)
                          }
                          placeholder={
                            col.filterPlaceholder ??
                            `Filter ${typeof col.header === "string" ? col.header : col.id}`
                          }
                          aria-label={`Filter ${typeof col.header === "string" ? col.header : col.id}`}
                          fullWidth
                        />
                      )}
                    </th>
                  ))}
                  {rowActions && <th />}
                </tr>
              )}
            </thead>

            <tbody className="divide-y divide-[color:var(--dewix-color-border,#e2e8f0)]">
              {loading ? (
                loadingState ? (
                  <tr>
                    <td colSpan={totalColumnCount} className="p-8 text-center">
                      {loadingState}
                    </td>
                  </tr>
                ) : (
                  Array.from({ length: loadingRows }).map((_, idx) => (
                    <tr key={`skeleton-${idx}`}>
                      {Array.from({ length: totalColumnCount }).map((__, cIdx) => (
                        <td
                          key={`sk-${idx}-${cIdx}`}
                          className={DATATABLE_DENSITY_CELL_CLASSES[density]}
                        >
                          <Skeleton variant="text" width="80%" height={16} />
                        </td>
                      ))}
                    </tr>
                  ))
                )
              ) : displayRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={totalColumnCount}
                    className="px-6 py-12 text-center text-sm text-[color:var(--dewix-color-text-muted,#64748b)]"
                  >
                    {emptyState ?? emptyMessage}
                  </td>
                </tr>
              ) : (
                displayRows.map((row, rowIdx) => {
                  const rowId = getRowId(row, rowIdx);
                  const isSelected = selectedIdSet.has(rowId);
                  const isExpanded = expandedIdSet.has(rowId);
                  const globalRowNum =
                    pagination && !isManualPagination
                      ? (clampedPage - 1) * activePageSize + rowIdx + 1
                      : rowIdx + 1;

                  return (
                    <Fragment key={rowId}>
                      <tr
                        data-selected={isSelected ? "true" : undefined}
                        onClick={
                          onRowClick
                            ? (e) => onRowClick(row, rowIdx, e)
                            : undefined
                        }
                        onDoubleClick={
                          onRowDoubleClick
                            ? (e) => onRowDoubleClick(row, rowIdx, e)
                            : undefined
                        }
                        className={cn(
                          "transition-colors duration-100 motion-reduce:transition-none",
                          isStriped &&
                            rowIdx % 2 === 1 &&
                            "bg-[color:var(--dewix-color-surface,#f8fafc)]",
                          hoverable &&
                            "hover:bg-[color:var(--dewix-color-surface,#f1f5f9)]",
                          isSelected &&
                            "bg-[color:var(--dewix-color-primary,#2563eb)]/10",
                          onRowClick && "cursor-pointer"
                        )}
                      >
                        {expandable && (
                          <td
                            className={cn(
                              DATATABLE_DENSITY_CELL_CLASSES[density],
                              isBordered &&
                                "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                            )}
                          >
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={isExpanded ? "Collapse row" : "Expand row"}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleExpand(rowId);
                              }}
                              className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-[color:var(--dewix-color-surface,#e2e8f0)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--dewix-color-primary,#2563eb)]"
                            >
                              {isExpanded ? "▾" : "▸"}
                            </button>
                          </td>
                        )}

                        {selectable && (
                          <td
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                              DATATABLE_DENSITY_CELL_CLASSES[density],
                              isBordered &&
                                "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                            )}
                          >
                            <Choice
                              type="checkbox"
                              aria-label={`Select row ${globalRowNum}`}
                              checked={isSelected}
                              onChange={(checked) =>
                                handleToggleRow(rowId, checked)
                              }
                            />
                          </td>
                        )}

                        {showRowNumbers && (
                          <td
                            className={cn(
                              "text-[color:var(--dewix-color-text-muted,#64748b)] tabular-nums",
                              DATATABLE_DENSITY_CELL_CLASSES[density],
                              isBordered &&
                                "border-r border-[color:var(--dewix-color-border,#e2e8f0)]"
                            )}
                          >
                            {globalRowNum}
                          </td>
                        )}

                        {visibleColumns.map((col) => {
                          const rawValue = getCellValue(row, col, rowIdx);
                          const rendered = col.cell
                            ? col.cell({
                                row,
                                rowIndex: rowIdx,
                                value: rawValue,
                                column: col,
                                isSelected,
                                isExpanded
                              })
                            : formatCellText(rawValue);

                          return (
                            <td
                              key={`${rowId}-${col.id}`}
                              className={cn(
                                DATATABLE_DENSITY_CELL_CLASSES[density],
                                getAlignClass(col.align),
                                isBordered &&
                                  "border-r border-[color:var(--dewix-color-border,#e2e8f0)] last:border-r-0",
                                col.sticky === "left" &&
                                  "sticky left-0 bg-[color:var(--dewix-color-background,#ffffff)]",
                                col.sticky === "right" &&
                                  "sticky right-0 bg-[color:var(--dewix-color-background,#ffffff)]"
                              )}
                            >
                              {rendered}
                            </td>
                          );
                        })}

                        {rowActions && (
                          <td
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                              "text-right",
                              DATATABLE_DENSITY_CELL_CLASSES[density]
                            )}
                          >
                            <DropdownMenu
                              items={rowActions(row, rowIdx)}
                              placement="bottom-end"
                              trigger={
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  aria-label={`Actions for row ${globalRowNum}`}
                                >
                                  ⋯
                                </Button>
                              }
                            />
                          </td>
                        )}
                      </tr>

                      {expandable && isExpanded && renderExpandedRow && (
                        <tr className="bg-[color:var(--dewix-color-surface,#f8fafc)]">
                          <td
                            colSpan={totalColumnCount}
                            className={DATATABLE_DENSITY_CELL_CLASSES[density]}
                          >
                            {renderExpandedRow(row, rowIdx)}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>

            {hasFooterRow && (
              <tfoot className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-surface,#f8fafc)] font-medium">
                <tr>
                  {expandable && <td />}
                  {selectable && <td />}
                  {showRowNumbers && <td />}
                  {visibleColumns.map((col) => (
                    <td
                      key={`foot-${col.id}`}
                      className={cn(
                        DATATABLE_DENSITY_CELL_CLASSES[density],
                        getAlignClass(col.align)
                      )}
                    >
                      {col.footer}
                    </td>
                  ))}
                  {rowActions && <td />}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {pagination && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--dewix-color-border,#e2e8f0)] px-4 py-3">
          <Pagination
            total={totalCount}
            page={clampedPage}
            onPageChange={updatePage}
            pageSize={activePageSize}
            onPageSizeChange={updatePageSize}
            pageSizeOptions={pageSizeOptions}
            showFirstLast
            showPreviousNext
            showInfo
            size="sm"
          />
        </div>
      )}

      {footer && (
        <div className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] px-4 py-3">
          {footer}
        </div>
      )}
    </div>
  );
}

export const DataTable = forwardRef(DataTableInner) as <
  TData = Record<string, unknown>
>(
  props: DataTableProps<TData> & { ref?: Ref<HTMLDivElement> }
) => ReactElement;
