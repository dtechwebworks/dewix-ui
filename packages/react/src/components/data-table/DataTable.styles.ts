import type { DataTableDensity, DataTableVariant } from "./DataTable.types.js";

export const DATATABLE_CONTAINER_BASE_CLASSES =
  "flex flex-col font-sans text-[color:var(--dewix-color-text,#0f172a)] bg-[color:var(--dewix-color-background,#ffffff)] overflow-hidden";

export const DATATABLE_VARIANT_CLASSES: Record<DataTableVariant, string> = {
  default:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] rounded-[var(--dewix-radius-lg,0.75rem)]",
  minimal: "border-0 rounded-[var(--dewix-radius-md,0.5rem)]",
  bordered:
    "border-2 border-[color:var(--dewix-color-border,#e2e8f0)] rounded-[var(--dewix-radius-lg,0.75rem)]",
  striped:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] rounded-[var(--dewix-radius-lg,0.75rem)]",
  elevated:
    "border border-[color:var(--dewix-color-border,#e2e8f0)] rounded-[var(--dewix-radius-lg,0.75rem)] shadow-[var(--dewix-shadow-lg,0_10px_25px_-5px_rgba(0,0,0,0.1))]"
};

export const DATATABLE_DENSITY_CELL_CLASSES: Record<DataTableDensity, string> = {
  compact: "px-3 py-1.5 text-xs",
  comfortable: "px-4 py-3 text-sm",
  spacious: "px-5 py-4 text-base"
};

export const DATATABLE_DENSITY_HEAD_CLASSES: Record<DataTableDensity, string> = {
  compact: "px-3 py-2 text-xs",
  comfortable: "px-4 py-3 text-xs",
  spacious: "px-5 py-3.5 text-sm"
};
