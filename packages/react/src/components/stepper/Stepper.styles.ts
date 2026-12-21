import type { StepperSize, StepperStatus } from "./Stepper.types.js";

export const STEPPER_ROOT_CLASSES = "flex flex-col font-sans text-text";

export const STEPPER_LIST_HORIZONTAL_CLASSES =
  "m-0 p-0 list-none flex items-start";

export const STEPPER_LIST_VERTICAL_CLASSES =
  "m-0 p-0 list-none flex flex-col";

export const STEPPER_INDICATOR_SIZE_CLASSES: Record<StepperSize, string> = {
  sm: "h-6 w-6 text-dewix-xs",
  md: "h-8 w-8 text-dewix-sm",
  lg: "h-10 w-10 text-dewix-md"
};

export const STEPPER_DOT_SIZE_CLASSES: Record<StepperSize, string> = {
  sm: "h-2.5 w-2.5",
  md: "h-3 w-3",
  lg: "h-4 w-4"
};

export const STEPPER_INDICATOR_STATUS_CLASSES: Record<StepperStatus, string> = {
  upcoming:
    "border border-[length:var(--dewix-border-width-thin)] border-border bg-background text-text-muted",
  active:
    "border-2 border-primary bg-primary text-primary-foreground shadow-dewix-sm",
  completed:
    "border border-primary bg-primary/15 text-primary",
  error:
    "border-2 border-danger bg-danger/10 text-danger"
};

export const STEPPER_TRIGGER_BASE_CLASSES =
  "group inline-flex items-center gap-2.5 text-left rounded-dewix-md transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed";

export const STEPPER_LABEL_SIZE_CLASSES: Record<StepperSize, string> = {
  sm: "text-dewix-xs font-medium",
  md: "text-dewix-sm font-medium",
  lg: "text-dewix-md font-semibold"
};

export const STEPPER_DESCRIPTION_CLASSES =
  "text-dewix-xs text-text-muted leading-4";

export const STEPPER_ERROR_TEXT_CLASSES =
  "text-dewix-xs text-danger leading-4";

export const STEPPER_CONNECTOR_HORIZONTAL_CLASSES =
  "flex-1 h-0.5 mx-2 mt-4 transition-colors duration-200 motion-reduce:transition-none";

export const STEPPER_CONNECTOR_VERTICAL_CLASSES =
  "w-0.5 min-h-[1.5rem] ml-4 my-1 transition-colors duration-200 motion-reduce:transition-none";

export const STEPPER_CONTENT_PANEL_CLASSES =
  "mt-4 rounded-dewix-md border border-[length:var(--dewix-border-width-thin)] border-border bg-background p-4 text-dewix-sm text-text";
