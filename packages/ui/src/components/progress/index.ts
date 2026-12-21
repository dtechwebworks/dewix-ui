import { withTheme } from "../../theme/withTheme.js";
import { Progress as ProgressBase } from "./Progress.js";
export const Progress = withTheme(ProgressBase, "Progress");
export type {
  ProgressAppearance,
  ProgressDescriptionPosition,
  ProgressLayout,
  ProgressPopupPosition,
  ProgressProps,
  ProgressRadius,
  ProgressSegment,
  ProgressSize,
  ProgressTitlePosition,
  ProgressValuePosition,
  ProgressVariant
} from "./Progress.types.js";
