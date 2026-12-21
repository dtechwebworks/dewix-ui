import { withTheme } from "../../theme/withTheme.js";
import { Spinner as SpinnerBase } from "./Spinner.js";
import { SpinnerOverlay as SpinnerOverlayBase } from "./Spinner.js";
export const Spinner = withTheme(SpinnerBase, "Spinner");
export const SpinnerOverlay = withTheme(SpinnerOverlayBase, "SpinnerOverlay");
export type {
  SpinnerLabelPosition,
  SpinnerOverlayProps,
  SpinnerProps,
  SpinnerSize,
  SpinnerVariant
} from "./Spinner.types.js";
