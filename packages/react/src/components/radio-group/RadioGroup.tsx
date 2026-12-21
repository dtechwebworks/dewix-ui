import { forwardRef, useId, type ChangeEvent } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  RADIO_GROUP_CIRCLE_CLASSES,
  RADIO_GROUP_DESCRIPTION_CLASSES,
  RADIO_GROUP_DOT_CLASSES,
  RADIO_GROUP_ERROR_CLASSES,
  RADIO_GROUP_FEEDBACK_SLOT_CLASSES,
  RADIO_GROUP_FIELDSET_CLASSES,
  RADIO_GROUP_HELPER_CLASSES,
  RADIO_GROUP_LEGEND_CLASSES,
  RADIO_GROUP_LIST_HORIZONTAL_CLASSES,
  RADIO_GROUP_LIST_VERTICAL_CLASSES,
  RADIO_GROUP_OPTION_DISABLED_CLASSES,
  RADIO_GROUP_OPTION_LABEL_CLASSES,
  RADIO_GROUP_OPTION_TEXT_CLASSES,
  RADIO_GROUP_OPTION_TEXT_GROUP_CLASSES,
  RADIO_GROUP_WRAPPER_CLASSES
} from "./RadioGroup.styles.js";
import type { RadioGroupProps } from "./RadioGroup.types.js";

/**
 * Accessible native radio group built with `<fieldset>` and `<legend>`.
 */
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  function RadioGroup(
    {
      options,
      value,
      defaultValue,
      onChange,
      label,
      description,
      disabled = false,
      required,
      name,
      orientation = "vertical",
      error,
      helperText,
      id,
      className,
      wrapperClassName,
      "aria-describedby": ariaDescribedBy,
      ...rest
    },
    ref
  ) {
    const generatedId = useId();
    const groupId = id ?? generatedId;
    const groupName = name ?? `${groupId}-radio-group`;
    const descId = `${groupId}-desc`;
    const errorId = `${groupId}-error`;
    const helperId = `${groupId}-helper`;

    const resolvedError = error ? error : undefined;
    const isInvalid = Boolean(resolvedError);
    const feedbackId = resolvedError
      ? errorId
      : helperText
        ? helperId
        : undefined;
    const describedBy =
      [ariaDescribedBy, description ? descId : undefined, feedbackId]
        .filter(Boolean)
        .join(" ") || undefined;

    const isControlled = value !== undefined;

    const handleOptionChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event.currentTarget.value, event);
    };

    const { styleProps, restProps } = extractStyleProps(rest);
    const { style: consumerStyle, ...fieldsetRest } = restProps;
    const mergedStyle = resolveStyleProps(styleProps, consumerStyle);

    return (
      <div className={cn(RADIO_GROUP_WRAPPER_CLASSES, wrapperClassName)}>
        <fieldset
          ref={ref}
          id={groupId}
          disabled={disabled}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy}
          style={mergedStyle}
          className={cn(RADIO_GROUP_FIELDSET_CLASSES, className)}
          {...fieldsetRest}
        >
          {label && (
            <legend className={RADIO_GROUP_LEGEND_CLASSES}>
              {label}
              {required && (
                <span aria-hidden="true" className="text-danger ml-0.5">
                  *
                </span>
              )}
            </legend>
          )}

          {description && (
            <p id={descId} className={RADIO_GROUP_DESCRIPTION_CLASSES}>
              {description}
            </p>
          )}

          <div
            className={
              orientation === "horizontal"
                ? RADIO_GROUP_LIST_HORIZONTAL_CLASSES
                : RADIO_GROUP_LIST_VERTICAL_CLASSES
            }
          >
            {options.map((option, index) => {
              const optionId = `${groupId}-option-${index}`;
              const optionDescId = `${optionId}-desc`;
              const optionDisabled = disabled || Boolean(option.disabled);

              return (
                <label
                  key={option.value}
                  htmlFor={optionId}
                  className={cn(
                    RADIO_GROUP_OPTION_LABEL_CLASSES,
                    optionDisabled && RADIO_GROUP_OPTION_DISABLED_CLASSES
                  )}
                >
                  <input
                    id={optionId}
                    type="radio"
                    name={groupName}
                    value={option.value}
                    checked={isControlled ? value === option.value : undefined}
                    defaultChecked={
                      !isControlled ? defaultValue === option.value : undefined
                    }
                    disabled={optionDisabled}
                    required={required}
                    onChange={handleOptionChange}
                    aria-describedby={
                      option.description ? optionDescId : undefined
                    }
                    className="sr-only peer"
                  />
                  <span aria-hidden="true" className={RADIO_GROUP_CIRCLE_CLASSES}>
                    <span className={RADIO_GROUP_DOT_CLASSES} />
                  </span>
                  <span className={RADIO_GROUP_OPTION_TEXT_GROUP_CLASSES}>
                    <span className={RADIO_GROUP_OPTION_TEXT_CLASSES}>
                      {option.label}
                    </span>
                    {option.description && (
                      <span
                        id={optionDescId}
                        className={RADIO_GROUP_DESCRIPTION_CLASSES}
                      >
                        {option.description}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {(resolvedError || helperText) && (
          <div className={RADIO_GROUP_FEEDBACK_SLOT_CLASSES}>
            {resolvedError ? (
              <p
                id={errorId}
                role="alert"
                className={RADIO_GROUP_ERROR_CLASSES}
              >
                {resolvedError}
              </p>
            ) : (
              <p id={helperId} className={RADIO_GROUP_HELPER_CLASSES}>
                {helperText}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";
