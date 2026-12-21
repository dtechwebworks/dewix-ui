import { withTheme } from "../../theme/withTheme.js";
import { Breadcrumb as BreadcrumbBase } from "./Breadcrumb.js";
export const Breadcrumb = withTheme(BreadcrumbBase, "Breadcrumb");
export type {
  BreadcrumbItemData,
  BreadcrumbProps,
  BreadcrumbSeparatorType,
  BreadcrumbSize,
  BreadcrumbStyleProps,
  BreadcrumbVariant
} from "./Breadcrumb.types.js";
