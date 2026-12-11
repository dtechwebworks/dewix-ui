import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  INPUT_BASE_CLASSES,
  INPUT_ERROR_CLASSES,
  INPUT_FEEDBACK_SLOT_CLASSES,
  INPUT_HELPER_CLASSES,
  INPUT_INVALID_STATE_CLASSES,
  INPUT_LABEL_CLASSES,
  INPUT_SIZE_CLASSES,
  INPUT_VALID_STATE_CLASSES,
  INPUT_WRAPPER_CLASSES
} from "./Input.styles.js";
import type { InputProps } from "./Input.types.js";
import { validateInputValue } from "./Input.validation.js";

/**
 * Accessible, theme-driven input component with optional built-in validation.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = "text",
    size = "md",
    label,
    helperText,
    error,
    fullWidth = false,
    validation,
    wrapperClassName,
    className,
    style,
    id,
    required,
    value,
    defaultValue,
    onChange,
    onBlur,
    onValidationChange,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const [touched, setTouched] = useState(false);
  const [internalError, setInternalError] = useState<string | undefined>(
    undefined
  );

  const initialValue =
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
        ? String(defaultValue)
        : "";
  const latestValueRef = useRef<string>(initialValue);
  if (value !== undefined) {
    latestValueRef.current = String(value);
  }

  const lastReportedErrorRef = useRef<string | undefined>(undefined);
  const prevExternalErrorRef = useRef<string | undefined>(error);

  const reportError = useCallback(
    (nextError: string | undefined) => {
      setInternalError(nextError);
      if (lastReportedErrorRef.current !== nextError) {
        lastReportedErrorRef.current = nextError;
        onValidationChange?.(nextError);
      }
    },
    [onValidationChange]
  );

  // Recalculate internal validation when an external error is cleared on a touched field.
  useEffect(() => {
    const hadExternalError = Boolean(prevExternalErrorRef.current);
    prevExternalErrorRef.current = error;

    if (hadExternalError && !error && touched && validation) {
      const nextError = validateInputValue(latestValueRef.current, validation);
      reportError(nextError);
    }
  }, [error, touched, validation, reportError]);

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const currentValue = event.currentTarget.value;
    latestValueRef.current = currentValue;

    if (!touched) {
      setTouched(true);
    }

    if (validation) {
      const nextError = validateInputValue(currentValue, validation);
      reportError(nextError);
    }

    onBlur?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.currentTarget.value;
    latestValueRef.current = nextValue;

    if (touched && validation) {
      const nextError = validateInputValue(nextValue, validation);
      reportError(nextError);
    }

    onChange?.(event);
  };

  const externalError = error ? error : undefined;
  const activeError = externalError ?? internalError;
  const isInvalid = Boolean(activeError);
  const isRequired = Boolean(required || validation?.required);

  const feedbackId = activeError
    ? errorId
    : helperText
      ? helperId
      : undefined;
  const describedBy =
    [ariaDescribedBy, feedbackId].filter(Boolean).join(" ") || undefined;

  const { styleProps, restProps } = extractStyleProps(rest);
  const mergedStyle = resolveStyleProps(styleProps, style);

  return (
    <div
      className={cn(
        INPUT_WRAPPER_CLASSES,
        fullWidth ? "w-full" : "w-fit min-w-64",
        wrapperClassName
      )}
    >
      {label && (
        <label htmlFor={inputId} className={INPUT_LABEL_CLASSES}>
          {label}
          {isRequired && (
            <span aria-hidden="true" className="text-danger ml-0.5">
              *
            </span>
          )}
        </label>
      )}

      <input
        ref={ref}
        id={inputId}
        type={type}
        required={required}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-invalid={isInvalid ? "true" : ariaInvalid}
        aria-describedby={describedBy}
        style={mergedStyle}
        className={cn(
          INPUT_BASE_CLASSES,
          isInvalid ? INPUT_INVALID_STATE_CLASSES : INPUT_VALID_STATE_CLASSES,
          INPUT_SIZE_CLASSES[size],
          className
        )}
        {...restProps}
      />

      <div className={INPUT_FEEDBACK_SLOT_CLASSES}>
        {activeError ? (
          <p id={errorId} role="alert" className={INPUT_ERROR_CLASSES}>
            {activeError}
          </p>
        ) : helperText ? (
          <p id={helperId} className={INPUT_HELPER_CLASSES}>
            {helperText}
          </p>
        ) : null}
      </div>
    </div>
  );
});

Input.displayName = "Input";
