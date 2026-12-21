import { withTheme } from "../../theme/withTheme.js";
import { DataTable as DataTableBase } from "./DataTable.js";
export const DataTable = withTheme(DataTableBase, "DataTable");
export type {
  DataTableAlign,
  DataTableCellContext,
  DataTableColumn,
  DataTableDensity,
  DataTableProps,
  DataTableSortDirection,
  DataTableSortItem,
  DataTableStyleProps,
  DataTableVariant
} from "./DataTable.types.js";
