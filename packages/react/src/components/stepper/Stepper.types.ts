import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type StepperOrientation = "horizontal" | "vertical";

export type StepperVariant =
  | "default"
  | "numbered"
  | "dots"
  | "pills"
  | "compact";

export type StepperSize = "sm" | "md" | "lg";

export type StepperStatus = "upcoming" | "active" | "completed" | "error";

export type StepperStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "height"
  | "fontSize"
  | "fontWeight"
>;

export interface StepperStepRenderState {
  index: number;
  status: StepperStatus;
  active: boolean;
  completed: boolean;
  disabled: boolean;
}

export interface StepperStepData {
  /** Step title/label. */
  label: ReactNode;
  /** Optional supporting description. */
  description?: ReactNode;
  /** Optional content rendered when this step is active. */
  content?: ReactNode;
  /** Custom icon for this step. */
  icon?: ReactNode;
  /** Custom icon when this step is completed. */
  completedIcon?: ReactNode;
  /** Custom icon when this step has an error. */
  errorIcon?: ReactNode;
  /** Marks the step as optional. */
  optional?: boolean;
  /** Custom optional tag text. Defaults to `"Optional"`. */
  optionalLabel?: ReactNode;
  /** Disables this step. */
  disabled?: boolean;
  /** Explicit status override. */
  status?: StepperStatus;
  /** Error message displayed when status is `"error"`. */
  errorMessage?: ReactNode;
  /** Optional custom renderer for the step trigger content. */
  render?: (state: StepperStepRenderState) => ReactNode;
}

export interface StepperRef {
  /** Advance to the next enabled step (or invoke `onComplete` on the final step). */
  nextStep: () => void;
  /** Move back to the previous enabled step. */
  previousStep: () => void;
  /** Jump to a specific 0-based step index if permitted. */
  goToStep: (index: number) => void;
  /** Underlying root DOM element. */
  element: HTMLDivElement | null;
}

export interface StepperProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    StepperStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Data-driven step definitions. */
  steps?: StepperStepData[];
  /** Optional custom children rendered alongside or instead of step definitions. */
  children?: ReactNode;
  /** Controlled 0-based active step index. */
  activeStep?: number;
  /** Uncontrolled initial 0-based active step index. Defaults to `0`. */
  defaultActiveStep?: number;
  /** Callback invoked when the active step changes. */
  onStepChange?: (step: number) => void;
  /** Callback invoked when `nextStep()` is called on the final step. */
  onComplete?: () => void;
  /** Layout orientation. Defaults to `"horizontal"`. */
  orientation?: StepperOrientation;
  /** Visual variant. Defaults to `"default"`. */
  variant?: StepperVariant;
  /** Size scale. Defaults to `"md"`. */
  size?: StepperSize;
  /** Restricts forward navigation to sequential permitted steps when `true`. Defaults to `true`. */
  linear?: boolean;
  /** Allows clicking permitted step indicators/labels to navigate. Defaults to `true`. */
  clickable?: boolean;
  /** Allows clicking already completed steps. Defaults to `true`. */
  allowClickCompleted?: boolean;
  /** Stretches horizontal stepper across full container width. Defaults to `true`. */
  fullWidth?: boolean;
  /** Shows connector lines between steps. Defaults to `true`. */
  showConnector?: boolean;
  /** Custom class name for connector lines. */
  connectorClassName?: string;
  /** Custom inline style for connector lines. */
  connectorStyle?: CSSProperties;
  /** Global custom icon for completed steps. */
  completedIcon?: ReactNode;
  /** Global custom icon for error steps. */
  errorIcon?: ReactNode;
  /** Renders the active step's content panel automatically. Defaults to `true`. */
  renderActiveContent?: boolean;
  /** Class name applied to the active step content panel. */
  contentClassName?: string;
  /** Gap between steps/controls. */
  gap?: CSSProperties["gap"];
  /** Accessible label for the stepper navigation landmark. */
  ariaLabel?: string;
}

export interface StepperStepProps {
  /** Step title/label. */
  label: ReactNode;
  /** Optional supporting description. */
  description?: ReactNode;
  /** Step panel content rendered when active. */
  children?: ReactNode;
  /** Custom icon for this step. */
  icon?: ReactNode;
  /** Custom completed icon. */
  completedIcon?: ReactNode;
  /** Custom error icon. */
  errorIcon?: ReactNode;
  /** Marks the step as optional. */
  optional?: boolean;
  /** Custom optional tag text. */
  optionalLabel?: ReactNode;
  /** Disables this step. */
  disabled?: boolean;
  /** Explicit status override. */
  status?: StepperStatus;
  /** Error message displayed when status is `"error"`. */
  errorMessage?: ReactNode;
  /** Optional class name applied to the step button/container. */
  className?: string;
}
