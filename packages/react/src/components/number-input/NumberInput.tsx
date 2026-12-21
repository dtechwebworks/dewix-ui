import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  clampNumber,
  formatNumberText,
  parseNumberText,
  roundToPrecision,
  stepNumber,
  wrapNumber,
} from "./number-utils.js";
import {
  numberInputErrorClasses,
  numberInputHelperClasses,
  numberInputLabelClasses,
  numberInputRootClasses,
  numberInputSizeClasses,
  numberInputStepperButtonClasses,
  numberInputVariantClasses,
  numberInputWrapperBaseClasses,
} from "./NumberInput.styles.js";
import type { NumberInputProps } from "./NumberInput.types.js";

function ChevronUpIcon() {
  return (
    <svg aria-hidden="true" className="h-3 w-3" viewBox="0 0 20 20" fill="none">
      <path
        d="M6 12l4-4 4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" className="h-3 w-3" viewBox="0 0 20 20" fill="none">
      <path
        d="M6 8l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 4.5v11M4.5 10h11"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
      <path
        d="M4.5 10h11"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const NumberInput = forwardRef<HTMLDivElement, NumberInputProps>(
  function NumberInput(props, forwardedRef) {
    const {
      value: controlledValue,
      defaultValue = null,
      onChange,
      onValueChange,
      min,
      max,
      step = 1,
      largeStep,
      precision,
      clampOnBlur = true,
      wrap = false,
      thousandSeparator = false,
      allowNegative = true,
      controlsPlacement = "stacked",
      showControls = true,
      holdToRepeat = true,
      incrementIcon,
      decrementIcon,
      prefix,
      suffix,
      unit,
      compact = false,
      variant = "default",
      size = "md",
      fullWidth = false,
      label,
      helperText,
      error,
      invalid = false,
      placeholder,
      name,
      required = false,
      disabled = false,
      readOnly = false,
      gap,
      controlClassName,
      className,
      style,
      id: providedId,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-numberinput-${generatedId}`;
    const inputId = `${baseId}-input`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const hasError = Boolean(error) || invalid;
    const errorMessage = typeof error === "boolean" ? undefined : error;

    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<number | null>(
      () => (defaultValue !== undefined ? defaultValue : null)
    );
    const currentValue = isControlled ? (controlledValue ?? null) : uncontrolledValue;

    const isFocusedRef = useRef(false);
    const lastCommittedRef = useRef<number | null>(currentValue);
    const [inputText, setInputText] = useState<string>(() =>
      formatNumberText(currentValue, { precision, thousandSeparator })
    );

    useEffect(() => {
      if (!isFocusedRef.current) {
        lastCommittedRef.current = currentValue;
        setInputText(
          formatNumberText(currentValue, { precision, thousandSeparator })
        );
      }
    }, [currentValue, precision, thousandSeparator]);

    const emitChange = useCallback(
      (next: number | null) => {
        if (!isControlled) {
          setUncontrolledValue(next);
        }
        onChange?.(next);
        onValueChange?.(next);
      },
      [isControlled, onChange, onValueChange]
    );

    const finalizeValue = useCallback(
      (rawVal: number | null): number | null => {
        if (rawVal === null || !Number.isFinite(rawVal)) return null;
        let result = rawVal;
        if (!allowNegative && result < 0) {
          result = 0;
        }
        if (typeof precision === "number") {
          result = roundToPrecision(result, precision);
        }
        if (clampOnBlur) {
          result = clampNumber(result, min, max);
        }
        return result;
      },
      [allowNegative, precision, clampOnBlur, min, max]
    );

    const stepBy = useCallback(
      (delta: number) => {
        if (disabled || readOnly) return;
        const base =
          currentValue !== null
            ? currentValue
            : typeof min === "number" && delta > 0
              ? min - delta
              : 0;
        let next = stepNumber(base, delta, precision);
        if (!allowNegative && next < 0) next = 0;
        next = wrap
          ? wrapNumber(next, min, max)
          : clampNumber(next, min, max);

        emitChange(next);
        setInputText(
          formatNumberText(next, {
            precision,
            thousandSeparator: isFocusedRef.current ? false : thousandSeparator,
          })
        );
      },
      [
        disabled,
        readOnly,
        currentValue,
        min,
        max,
        precision,
        allowNegative,
        wrap,
        emitChange,
        thousandSeparator,
      ]
    );

    // Hold-to-repeat timer refs
    const stepByRef = useRef(stepBy);
    stepByRef.current = stepBy;
    const holdDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const stopHold = useCallback(() => {
      if (holdDelayRef.current !== null) {
        clearTimeout(holdDelayRef.current);
        holdDelayRef.current = null;
      }
      if (holdIntervalRef.current !== null) {
        clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
      }
    }, []);

    useEffect(() => stopHold, [stopHold]);

    const startHold = (delta: number) => {
      if (disabled || readOnly) return;
      stepByRef.current(delta);
      if (!holdToRepeat) return;
      stopHold();
      holdDelayRef.current = setTimeout(() => {
        holdIntervalRef.current = setInterval(() => {
          stepByRef.current(delta);
        }, 75);
      }, 400);
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const raw = e.target.value;

      // Allow partial valid numeric input without fighting the user's typing
      const sep = typeof thousandSeparator === "string" ? thousandSeparator : ",";
      const stripped = thousandSeparator ? raw.split(sep).join("") : raw;
      const pattern = allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
      if (!pattern.test(stripped)) {
        return;
      }

      setInputText(raw);

      if (stripped.trim() === "") {
        emitChange(null);
        return;
      }

      const parsed = parseNumberText(raw, thousandSeparator);
      if (parsed !== null) {
        emitChange(parsed);
      }
    };

    const commitInputText = () => {
      const parsed = parseNumberText(inputText, thousandSeparator);
      const finalized = finalizeValue(parsed);
      lastCommittedRef.current = finalized;
      if (finalized !== currentValue) {
        emitChange(finalized);
      }
      setInputText(
        formatNumberText(finalized, { precision, thousandSeparator })
      );
    };

    const handleFocus = () => {
      isFocusedRef.current = true;
      lastCommittedRef.current = currentValue;
      if (thousandSeparator && currentValue !== null) {
        setInputText(
          formatNumberText(currentValue, {
            precision,
            thousandSeparator: false,
          })
        );
      }
    };

    const handleBlur = () => {
      isFocusedRef.current = false;
      if (!disabled && !readOnly) {
        commitInputText();
      }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const bigStep = largeStep ?? step * 10;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          stepBy(step);
          break;
        case "ArrowDown":
          e.preventDefault();
          stepBy(-step);
          break;
        case "PageUp":
          e.preventDefault();
          stepBy(bigStep);
          break;
        case "PageDown":
          e.preventDefault();
          stepBy(-bigStep);
          break;
        case "Home":
          if (typeof min === "number" && Number.isFinite(min)) {
            e.preventDefault();
            emitChange(min);
            setInputText(
              formatNumberText(min, {
                precision,
                thousandSeparator: false,
              })
            );
          }
          break;
        case "End":
          if (typeof max === "number" && Number.isFinite(max)) {
            e.preventDefault();
            emitChange(max);
            setInputText(
              formatNumberText(max, {
                precision,
                thousandSeparator: false,
              })
            );
          }
          break;
        case "Enter":
          commitInputText();
          break;
        case "Escape":
          e.preventDefault();
          emitChange(lastCommittedRef.current);
          setInputText(
            formatNumberText(lastCommittedRef.current, {
              precision,
              thousandSeparator: false,
            })
          );
          break;
        default:
          break;
      }
    };

    const isDecrementDisabled =
      disabled ||
      readOnly ||
      (!wrap &&
        currentValue !== null &&
        typeof min === "number" &&
        currentValue <= min);

    const isIncrementDisabled =
      disabled ||
      readOnly ||
      (!wrap &&
        currentValue !== null &&
        typeof max === "number" &&
        currentValue >= max);

    const effectivePlacement = showControls ? controlsPlacement : "none";

    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    const renderDecrementButton = (extraClass?: string) => (
      <button
        type="button"
        tabIndex={-1}
        aria-label="Decrement"
        disabled={isDecrementDisabled}
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(-step);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className={cn(numberInputStepperButtonClasses, extraClass)}
      >
        {decrementIcon ??
          (effectivePlacement === "stacked" ? <ChevronDownIcon /> : <MinusIcon />)}
      </button>
    );

    const renderIncrementButton = (extraClass?: string) => (
      <button
        type="button"
        tabIndex={-1}
        aria-label="Increment"
        disabled={isIncrementDisabled}
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(step);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className={cn(numberInputStepperButtonClasses, extraClass)}
      >
        {incrementIcon ??
          (effectivePlacement === "stacked" ? <ChevronUpIcon /> : <PlusIcon />)}
      </button>
    );

    return (
      <div
        ref={forwardedRef}
        className={cn(
          numberInputRootClasses,
          fullWidth && "w-full",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className={numberInputLabelClasses}
          >
            <span>{label}</span>
            {required && (
              <span
                aria-hidden="true"
                className="text-[color:var(--dewix-color-danger,#dc2626)]"
              >
                *
              </span>
            )}
          </label>
        )}

        <div
          className={cn(
            numberInputWrapperBaseClasses,
            numberInputVariantClasses[variant],
            numberInputSizeClasses[size],
            fullWidth ? "w-full" : "min-w-[160px]",
            hasError &&
              "border-[color:var(--dewix-color-danger,#dc2626)] focus-within:ring-[var(--dewix-color-danger,#dc2626)]",
            disabled && "opacity-50 cursor-not-allowed pointer-events-none",
            controlClassName
          )}
        >
          {effectivePlacement === "sides" &&
            renderDecrementButton(
              "w-8 border-r border-[color:var(--dewix-color-border,#d1d5db)]"
            )}

          {effectivePlacement === "left" && (
            <div className="flex border-r border-[color:var(--dewix-color-border,#d1d5db)]">
              {renderDecrementButton("w-7")}
              {renderIncrementButton(
                "w-7 border-l border-[color:var(--dewix-color-border,#d1d5db)]"
              )}
            </div>
          )}

          {prefix && (
            <span className="flex items-center pl-2.5 text-[color:var(--dewix-color-text-muted,#6b7280)] select-none">
              {prefix}
            </span>
          )}

          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            name={name}
            value={inputText}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-valuenow={currentValue ?? undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-labelledby={label ? labelId : undefined}
            aria-invalid={hasError || undefined}
            aria-required={required || undefined}
            aria-describedby={describedBy}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-inherit outline-none tabular-nums placeholder:text-[color:var(--dewix-color-text-muted,#6b7280)]",
              compact ? "px-2 py-1" : "px-3 py-1.5"
            )}
          />

          {unit && (
            <span className="flex items-center pr-2 text-xs text-[color:var(--dewix-color-text-muted,#6b7280)] select-none">
              {unit}
            </span>
          )}

          {suffix && (
            <span className="flex items-center pr-2.5 text-[color:var(--dewix-color-text-muted,#6b7280)] select-none">
              {suffix}
            </span>
          )}

          {effectivePlacement === "stacked" && (
            <div className="flex w-7 flex-col border-l border-[color:var(--dewix-color-border,#d1d5db)]">
              {renderIncrementButton(
                "flex-1 border-b border-[color:var(--dewix-color-border,#d1d5db)]"
              )}
              {renderDecrementButton("flex-1")}
            </div>
          )}

          {effectivePlacement === "right" && (
            <div className="flex border-l border-[color:var(--dewix-color-border,#d1d5db)]">
              {renderDecrementButton("w-7")}
              {renderIncrementButton(
                "w-7 border-l border-[color:var(--dewix-color-border,#d1d5db)]"
              )}
            </div>
          )}

          {effectivePlacement === "sides" &&
            renderIncrementButton(
              "w-8 border-l border-[color:var(--dewix-color-border,#d1d5db)]"
            )}
        </div>

        {errorMessage ? (
          <div id={errorId} role="alert" className={numberInputErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={numberInputHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
