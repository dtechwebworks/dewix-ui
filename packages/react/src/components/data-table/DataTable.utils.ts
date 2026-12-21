import type {
  DataTableColumn,
  DataTableSortItem
} from "./DataTable.types.js";

export function getCellValue<TData>(
  row: TData,
  column: DataTableColumn<TData>,
  rowIndex: number
): unknown {
  if (column.accessorFn) {
    return column.accessorFn(row, rowIndex);
  }
  if (column.accessorKey && row && typeof row === "object") {
    return (row as Record<string, unknown>)[column.accessorKey];
  }
  if (row && typeof row === "object" && column.id in (row as object)) {
    return (row as Record<string, unknown>)[column.id];
  }
  return undefined;
}

export function compareCellValues(a: unknown, b: unknown): number {
  const aEmpty = a === null || a === undefined || a === "";
  const bEmpty = b === null || b === undefined || b === "";
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base"
  });
}

export function formatCellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function filterRows<TData>(
  rows: TData[],
  columns: DataTableColumn<TData>[],
  globalFilter: string,
  columnFilters: Record<string, string>
): TData[] {
  const trimmedGlobal = globalFilter.trim().toLowerCase();
  const activeColFilters = Object.entries(columnFilters).filter(
    ([, v]) => v.trim().length > 0
  );

  if (!trimmedGlobal && activeColFilters.length === 0) {
    return rows;
  }

  const searchableCols = columns.filter((c) => c.filterable !== false);

  return rows.filter((row, rowIndex) => {
    if (trimmedGlobal) {
      const matchedGlobal = searchableCols.some((col) => {
        const val = getCellValue(row, col, rowIndex);
        if (col.filterFn) {
          return col.filterFn(row, trimmedGlobal, val);
        }
        return formatCellText(val).toLowerCase().includes(trimmedGlobal);
      });
      if (!matchedGlobal) return false;
    }

    for (const [colId, rawFilter] of activeColFilters) {
      const col = columns.find((c) => c.id === colId);
      if (!col) continue;
      const val = getCellValue(row, col, rowIndex);
      const q = rawFilter.trim().toLowerCase();
      if (col.filterFn) {
        if (!col.filterFn(row, rawFilter, val)) return false;
      } else if (!formatCellText(val).toLowerCase().includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function sortRows<TData>(
  rows: TData[],
  columns: DataTableColumn<TData>[],
  sorting: DataTableSortItem[]
): TData[] {
  if (sorting.length === 0) return rows;

  const colMap = new Map(columns.map((c) => [c.id, c]));
  const indexed = rows.map((row, idx) => ({ row, idx }));

  indexed.sort((a, b) => {
    for (const sort of sorting) {
      const col = colMap.get(sort.id);
      if (!col) continue;
      let cmp = 0;
      if (col.sortFn) {
        cmp = col.sortFn(a.row, b.row);
      } else {
        const valA = getCellValue(a.row, col, a.idx);
        const valB = getCellValue(b.row, col, b.idx);
        cmp = compareCellValues(valA, valB);
      }
      if (cmp !== 0) {
        return sort.direction === "asc" ? cmp : -cmp;
      }
    }
    return a.idx - b.idx;
  });

  return indexed.map((entry) => entry.row);
}
