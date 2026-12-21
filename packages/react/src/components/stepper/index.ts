import { withTheme } from "../../theme/withTheme.js";
import { Stepper as StepperBase } from "./Stepper.js";
export const Stepper = withTheme(StepperBase, "Stepper");
export type {
  StepperOrientation,
  StepperProps,
  StepperRef,
  StepperSize,
  StepperStatus,
  StepperStepData,
  StepperStepRenderState,
  StepperStyleProps,
  StepperVariant
} from "./Stepper.types.js";
