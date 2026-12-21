import { withTheme } from "../../theme/withTheme.js";
import { Pagination as PaginationBase } from "./Pagination.js";
export const Pagination = withTheme(PaginationBase, "Pagination");
export type {
  PaginationInfoDetails,
  PaginationInfoPosition,
  PaginationMode,
  PaginationProps,
  PaginationSize,
  PaginationStyleProps,
  PaginationVariant
} from "./Pagination.types.js";
