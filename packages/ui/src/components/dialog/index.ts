import { withTheme } from "../../theme/withTheme.js";
import { Dialog as DialogBase } from "./Dialog.js";
export const Dialog = withTheme(DialogBase, "Dialog");
export type {
  DialogAnimation,
  DialogBackdropAnimation,
  DialogCancelConfig,
  DialogConfirmConfig,
  DialogOverlayVariant,
  DialogPlacement,
  DialogPosition,
  DialogProps,
  DialogReducedMotion,
  DialogSize,
  DialogEasing
} from "./Dialog.types.js";
