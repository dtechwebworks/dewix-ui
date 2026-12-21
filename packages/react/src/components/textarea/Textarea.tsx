import { forwardRef, useId, useState, type ChangeEvent } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  TEXTAREA_BASE_CLASSES,
  TEXTAREA_COUNT_CLASSES,
  TEXTAREA_ERROR_CLASSES,
  TEXTAREA_FEEDBACK_ROW_CLASSES,
  TEXTAREA_HELPER_CLASSES,
  TEXTAREA_INVALID_STATE_CLASSES,
  TEXTAREA_LABEL_CLASSES,
  TEXTAREA_RESIZE_CLASSES,
  TEXTAREA_SIZE_CLASSES,
  TEXTAREA_VALID_STATE_CLASSES,
  TEXTAREA_WRAPPER_CLASSES
} from "./Textarea.styles.js";
import type { TextareaProps } from "./Textarea.types.js";

/**
 * Accessible, theme-driven native `<textarea>` component matching DEWIX Input and Select styling.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      helperText,
      error,
      size = "md",
      resize = "vertical",
      fullWidth = false,
      showCount = false,
      wrapperClassName,
      className,
      style,
      id,
      rows = 3,
      required,
      value,
      defaultValue,
      maxLength,
      onChange,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;

    const [uncontrolledLength, setUncontrolledLength] = useState(() =>
      defaultValue !== undefined ? String(defaultValue).length : 0
    );

    const currentLength =
      value !== undefined ? String(value).length : uncontrolledLength;

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      if (value === undefined) {
        setUncontrolledLength(event.currentTarget.value.length);
      }
      onChange?.(event);
    };

    const resolvedError = error ? error : undefined;
    const isInvalid = Boolean(resolvedError);

    const feedbackId = resolvedError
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
          TEXTAREA_WRAPPER_CLASSES,
          fullWidth ? "w-full" : "w-fit min-w-64",
          wrapperClassName
        )}
      >
        {label && (
          <label htmlFor={textareaId} className={TEXTAREA_LABEL_CLASSES}>
            {label}
            {required && (
              <span aria-hidden="true" className="text-danger ml-0.5">
                *
              </span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onChange={handleChange}
          aria-invalid={isInvalid ? "true" : ariaInvalid}
          aria-describedby={describedBy}
          style={mergedStyle}
          className={cn(
            TEXTAREA_BASE_CLASSES,
            isInvalid
              ? TEXTAREA_INVALID_STATE_CLASSES
              : TEXTAREA_VALID_STATE_CLASSES,
            TEXTAREA_SIZE_CLASSES[size],
            TEXTAREA_RESIZE_CLASSES[resize],
            className
          )}
          {...restProps}
        />

        <div className={TEXTAREA_FEEDBACK_ROW_CLASSES}>
          <div className="min-w-0">
            {resolvedError ? (
              <p id={errorId} role="alert" className={TEXTAREA_ERROR_CLASSES}>
                {resolvedError}
              </p>
            ) : helperText ? (
              <p id={helperId} className={TEXTAREA_HELPER_CLASSES}>
                {helperText}
              </p>
            ) : null}
          </div>
          {showCount && (
            <span className={TEXTAREA_COUNT_CLASSES}>
              {currentLength}
              {maxLength !== undefined ? ` / ${maxLength}` : ""}
            </span>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
