import {
  Children,
  forwardRef,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  STEPPER_CONNECTOR_HORIZONTAL_CLASSES,
  STEPPER_CONNECTOR_VERTICAL_CLASSES,
  STEPPER_CONTENT_PANEL_CLASSES,
  STEPPER_DESCRIPTION_CLASSES,
  STEPPER_DOT_SIZE_CLASSES,
  STEPPER_ERROR_TEXT_CLASSES,
  STEPPER_INDICATOR_SIZE_CLASSES,
  STEPPER_INDICATOR_STATUS_CLASSES,
  STEPPER_LABEL_SIZE_CLASSES,
  STEPPER_LIST_HORIZONTAL_CLASSES,
  STEPPER_LIST_VERTICAL_CLASSES,
  STEPPER_ROOT_CLASSES,
  STEPPER_TRIGGER_BASE_CLASSES
} from "./Stepper.styles.js";
import type {
  StepperProps,
  StepperRef,
  StepperStatus,
  StepperStepData,
  StepperStepProps
} from "./Stepper.types.js";

function DefaultCheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DefaultErrorIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
      <path
        d="M8 4.5v4M8 11.25h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StepperStep(_props: StepperStepProps) {
  return null;
}
StepperStep.displayName = "Stepper.Step";

function extractCompoundSteps(children: ReactNode): Array<
  StepperStepData & { className?: string }
> {
  const result: Array<StepperStepData & { className?: string }> = [];
  Children.forEach(children, (child) => {
    if (isValidElement<StepperStepProps>(child) && child.type === StepperStep) {
      const p = child.props;
      result.push({
        label: p.label,
        description: p.description,
        content: p.children,
        icon: p.icon,
        completedIcon: p.completedIcon,
        errorIcon: p.errorIcon,
        optional: p.optional,
        optionalLabel: p.optionalLabel,
        disabled: p.disabled,
        status: p.status,
        errorMessage: p.errorMessage,
        className: p.className
      });
    }
  });
  return result;
}

const StepperRoot = forwardRef<StepperRef, StepperProps>(function Stepper(
  {
    steps: dataSteps,
    children,
    activeStep: controlledStep,
    defaultActiveStep = 0,
    onStepChange,
    onComplete,
    orientation = "horizontal",
    variant = "default",
    size = "md",
    linear = true,
    clickable = true,
    allowClickCompleted = true,
    fullWidth = true,
    showConnector = true,
    connectorClassName,
    connectorStyle,
    completedIcon: globalCompletedIcon,
    errorIcon: globalErrorIcon,
    renderActiveContent = true,
    contentClassName,
    gap,
    ariaLabel = "Progress steps",
    className,
    style,
    id,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const rootRef = useRef<HTMLDivElement | null>(null);

  const resolvedSteps = useMemo(() => {
    if (dataSteps !== undefined) {
      return dataSteps as Array<StepperStepData & { className?: string }>;
    }
    return extractCompoundSteps(children);
  }, [children, dataSteps]);

  const [uncontrolledStep, setUncontrolledStep] = useState(defaultActiveStep);
  const isControlled = controlledStep !== undefined;
  const rawStep = isControlled ? controlledStep : uncontrolledStep;

  const activeIndex =
    resolvedSteps.length === 0
      ? -1
      : Math.min(resolvedSteps.length - 1, Math.max(0, Math.floor(rawStep)));

  const [highestVisited, setHighestVisited] = useState(() =>
    Math.max(0, activeIndex)
  );

  useEffect(() => {
    if (activeIndex > highestVisited) {
      setHighestVisited(activeIndex);
    }
  }, [activeIndex, highestVisited]);

  const commitStep = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= resolvedSteps.length) return;
      if (resolvedSteps[nextIdx]?.disabled) return;
      if (!isControlled) {
        setUncontrolledStep(nextIdx);
      }
      if (nextIdx !== activeIndex) {
        onStepChange?.(nextIdx);
      }
    },
    [activeIndex, isControlled, onStepChange, resolvedSteps]
  );

  const canClickStep = useCallback(
    (idx: number): boolean => {
      if (!clickable) return false;
      const step = resolvedSteps[idx];
      if (!step || step.disabled) return false;
      if (idx < activeIndex && !allowClickCompleted) return false;
      if (linear && idx > Math.max(highestVisited, activeIndex) + 1) {
        return false;
      }
      return true;
    },
    [activeIndex, allowClickCompleted, clickable, highestVisited, linear, resolvedSteps]
  );

  const nextStep = useCallback(() => {
    for (let i = activeIndex + 1; i < resolvedSteps.length; i++) {
      if (!resolvedSteps[i]?.disabled) {
        commitStep(i);
        return;
      }
    }
    onComplete?.();
  }, [activeIndex, commitStep, onComplete, resolvedSteps]);

  const previousStep = useCallback(() => {
    for (let i = activeIndex - 1; i >= 0; i--) {
      if (!resolvedSteps[i]?.disabled) {
        commitStep(i);
        return;
      }
    }
  }, [activeIndex, commitStep, resolvedSteps]);

  const goToStep = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= resolvedSteps.length) return;
      if (resolvedSteps[idx]?.disabled) return;
      if (linear && idx > Math.max(highestVisited, activeIndex) + 1) return;
      commitStep(idx);
    },
    [activeIndex, commitStep, highestVisited, linear, resolvedSteps]
  );

  useImperativeHandle(
    ref,
    () => ({
      nextStep,
      previousStep,
      goToStep,
      element: rootRef.current
    }),
    [goToStep, nextStep, previousStep]
  );

  const { styleProps, restProps } = extractStyleProps(
    rest as Record<string, unknown>
  );
  const rootStyle = resolveStyleProps(styleProps, {
    ...(gap !== undefined ? { gap } : {}),
    ...style
  });

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    const rootEl = rootRef.current;
    if (!rootEl) return;

    const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

    const triggers = Array.from(
      rootEl.querySelectorAll<HTMLButtonElement>('[data-stepper-trigger="true"]')
    );
    const enabledIndices = triggers
      .map((btn, i) => (!btn.disabled ? i : -1))
      .filter((i) => i !== -1);

    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(idx);
    let targetIdx: number | null = null;

    if (event.key === nextKey) {
      targetIdx =
        pos < enabledIndices.length - 1
          ? enabledIndices[pos + 1]!
          : enabledIndices[0]!;
    } else if (event.key === prevKey) {
      targetIdx =
        pos > 0
          ? enabledIndices[pos - 1]!
          : enabledIndices[enabledIndices.length - 1]!;
    } else if (event.key === "Home") {
      targetIdx = enabledIndices[0]!;
    } else if (event.key === "End") {
      targetIdx = enabledIndices[enabledIndices.length - 1]!;
    }

    if (targetIdx !== null) {
      event.preventDefault();
      triggers[targetIdx]?.focus();
    }
  };

  const getStepStatus = (step: StepperStepData, idx: number): StepperStatus => {
    if (step.status) return step.status;
    if (idx < activeIndex) return "completed";
    if (idx === activeIndex) return "active";
    return "upcoming";
  };

  const activeStepData = activeIndex >= 0 ? resolvedSteps[activeIndex] : undefined;

  return (
    <div
      ref={rootRef}
      id={baseId}
      data-orientation={orientation}
      data-variant={variant}
      data-size={size}
      style={rootStyle}
      className={cn(
        STEPPER_ROOT_CLASSES,
        fullWidth ? "w-full" : "w-fit",
        className
      )}
      {...restProps}
    >
      <nav aria-label={ariaLabel}>
        <ol
          className={cn(
            orientation === "horizontal"
              ? STEPPER_LIST_HORIZONTAL_CLASSES
              : STEPPER_LIST_VERTICAL_CLASSES,
            fullWidth && orientation === "horizontal" && "w-full"
          )}
        >
          {resolvedSteps.map((step, idx) => {
            const status = getStepStatus(step, idx);
            const isActive = idx === activeIndex;
            const isCompleted = status === "completed";
            const isError = status === "error";
            const isDisabled = Boolean(step.disabled);
            const isPermitted = canClickStep(idx);
            const isLast = idx === resolvedSteps.length - 1;
            const descId = `${baseId}-step-desc-${idx}`;

            const indicatorNode =
              variant === "dots" ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "rounded-full transition-colors motion-reduce:transition-none",
                    STEPPER_DOT_SIZE_CLASSES[size],
                    isActive
                      ? "bg-primary ring-4 ring-primary/20"
                      : isCompleted
                        ? "bg-primary"
                        : isError
                          ? "bg-danger"
                          : "bg-border"
                  )}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center rounded-full font-semibold transition-colors motion-reduce:transition-none",
                    STEPPER_INDICATOR_SIZE_CLASSES[size],
                    STEPPER_INDICATOR_STATUS_CLASSES[status]
                  )}
                >
                  {isError ? (
                    step.errorIcon ?? globalErrorIcon ?? <DefaultErrorIcon />
                  ) : isCompleted ? (
                    step.completedIcon ??
                    globalCompletedIcon ?? <DefaultCheckIcon />
                  ) : step.icon ? (
                    step.icon
                  ) : (
                    idx + 1
                  )}
                </span>
              );

            const triggerBody = step.render ? (
              step.render({
                index: idx,
                status,
                active: isActive,
                completed: isCompleted,
                disabled: isDisabled
              })
            ) : (
              <>
                {indicatorNode}
                <span className="flex flex-col min-w-0">
                  <span
                    className={cn(
                      STEPPER_LABEL_SIZE_CLASSES[size],
                      isActive
                        ? "text-text font-semibold"
                        : isError
                          ? "text-danger"
                          : "text-text-muted",
                      "truncate"
                    )}
                  >
                    {step.label}
                  </span>
                  {step.optional && (
                    <span className="text-dewix-xs text-text-muted">
                      {step.optionalLabel ?? "Optional"}
                    </span>
                  )}
                  {step.description && variant !== "compact" && (
                    <span id={descId} className={STEPPER_DESCRIPTION_CLASSES}>
                      {step.description}
                    </span>
                  )}
                  {isError && step.errorMessage && (
                    <span role="alert" className={STEPPER_ERROR_TEXT_CLASSES}>
                      {step.errorMessage}
                    </span>
                  )}
                </span>
              </>
            );

            const triggerEl = (
              <button
                type="button"
                data-stepper-trigger="true"
                data-status={status}
                aria-current={isActive ? "step" : undefined}
                aria-disabled={isDisabled || !isPermitted || undefined}
                aria-describedby={step.description ? descId : undefined}
                disabled={isDisabled}
                onClick={() => {
                  if (isPermitted) {
                    commitStep(idx);
                  }
                }}
                onKeyDown={(e) => handleTriggerKeyDown(e, idx)}
                className={cn(
                  STEPPER_TRIGGER_BASE_CLASSES,
                  variant === "pills" &&
                    cn(
                      "rounded-full px-3 py-1.5",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-surface"
                    ),
                  !isPermitted && !isDisabled && "cursor-default",
                  step.className
                )}
              >
                {triggerBody}
              </button>
            );

            return (
              <Fragment key={idx}>
                <li
                  className={cn(
                    "flex",
                    orientation === "horizontal"
                      ? "flex-col items-start shrink-0"
                      : "flex-col items-stretch"
                  )}
                >
                  {triggerEl}
                  {orientation === "vertical" &&
                    renderActiveContent &&
                    isActive &&
                    step.content !== undefined && (
                      <div
                        className={cn(
                          "ml-4 pl-6 py-2 border-l-2 border-primary/30 text-dewix-sm text-text",
                          contentClassName
                        )}
                      >
                        {step.content}
                      </div>
                    )}
                  {orientation === "vertical" && showConnector && !isLast && (
                    <div
                      aria-hidden="true"
                      style={connectorStyle}
                      className={cn(
                        STEPPER_CONNECTOR_VERTICAL_CLASSES,
                        isCompleted ? "bg-primary" : "bg-border",
                        connectorClassName
                      )}
                    />
                  )}
                </li>
                {orientation === "horizontal" && showConnector && !isLast && (
                  <li
                    aria-hidden="true"
                    style={connectorStyle}
                    className={cn(
                      STEPPER_CONNECTOR_HORIZONTAL_CLASSES,
                      isCompleted ? "bg-primary" : "bg-border",
                      connectorClassName
                    )}
                  />
                )}
              </Fragment>
            );
          })}
        </ol>
      </nav>

      {orientation === "horizontal" &&
        renderActiveContent &&
        activeStepData?.content !== undefined && (
          <div className={cn(STEPPER_CONTENT_PANEL_CLASSES, contentClassName)}>
            {activeStepData.content}
          </div>
        )}
    </div>
  );
});

export const Stepper = StepperRoot;
Stepper.displayName = "Stepper";
