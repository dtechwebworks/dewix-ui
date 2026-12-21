import { withTheme } from "../../theme/withTheme.js";
import { Rating as RatingBase } from "./Rating.js";
export const Rating = withTheme(RatingBase, "Rating");
export type {
  RatingPrecision,
  RatingProps,
  RatingRenderIconContext,
  RatingSize,
  RatingStyleProps,
  RatingVariant,
} from "./Rating.types.js";
