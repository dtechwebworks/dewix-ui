import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type Ref
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  CHOICE_CHECKBOX_BOX_CLASSES,
  CHOICE_CHECKBOX_ERROR_CLASSES,
  CHOICE_DESCRIPTION_CLASSES,
  CHOICE_DISABLED_LABEL_CLASSES,
  CHOICE_ERROR_CLASSES,
  CHOICE_FEEDBACK_SLOT_CLASSES,
  CHOICE_HELPER_CLASSES,
  CHOICE_LABEL_TEXT_CLASSES,
  CHOICE_RADIO_CIRCLE_CLASSES,
  CHOICE_RADIO_DOT_CLASSES,
  CHOICE_ROW_LABEL_CLASSES,
  CHOICE_TEXT_GROUP_CLASSES,
  CHOICE_WRAPPER_CLASSES
} from "./Choice.styles.js";
import type {
  CheckboxChoiceProps,
  ChoiceProps,
  RadioChoiceProps
} from "./Choice.types.js";

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && "current" in ref) {
    (ref as { current: T | null }).current = value;
  }
}

function CheckboxControl({
  props,
  forwardedRef
}: {
  props: CheckboxChoiceProps;
  forwardedRef?: Ref<HTMLInputElement>;
}) {
  const {
    type: _type,
    checked,
    defaultChecked,
    onChange,
    indeterminate = false,
    label,
    description,
    disabled = false,
    required,
    name,
    value,
    id,
    error,
    helperText,
    className,
    wrapperClassName,
    style,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy
  } = props;

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = `${inputId}-desc`;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const localRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (localRef.current) {
      localRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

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

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.currentTarget.checked, event);
  };

  const { styleProps } = extractStyleProps(props as unknown as Record<string, unknown>);
  const mergedStyle = resolveStyleProps(styleProps, style);

  return (
    <div className={cn(CHOICE_WRAPPER_CLASSES, wrapperClassName)} style={mergedStyle}>
      <label
        htmlFor={inputId}
        className={cn(
          CHOICE_ROW_LABEL_CLASSES,
          disabled && CHOICE_DISABLED_LABEL_CLASSES
        )}
      >
        <input
          ref={(node) => {
            localRef.current = node;
            assignRef(forwardedRef, node);
          }}
          id={inputId}
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          onChange={handleChange}
          aria-label={ariaLabel}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy}
          className={cn("sr-only peer", className)}
        />
        <span
          aria-hidden="true"
          className={cn(
            CHOICE_CHECKBOX_BOX_CLASSES,
            isInvalid && CHOICE_CHECKBOX_ERROR_CLASSES,
            indeterminate && "bg-primary border-primary"
          )}
        >
          {indeterminate ? (
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6h7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg className="check-icon h-3 w-3" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6l2.5 2.5 4.5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>

        {(label || description) && (
          <span className={CHOICE_TEXT_GROUP_CLASSES}>
            {label && (
              <span className={CHOICE_LABEL_TEXT_CLASSES}>
                {label}
                {required && (
                  <span aria-hidden="true" className="text-danger ml-0.5">
                    *
                  </span>
                )}
              </span>
            )}
            {description && (
              <span id={descId} className={CHOICE_DESCRIPTION_CLASSES}>
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {(resolvedError || helperText) && (
        <div className={CHOICE_FEEDBACK_SLOT_CLASSES}>
          {resolvedError ? (
            <p id={errorId} role="alert" className={CHOICE_ERROR_CLASSES}>
              {resolvedError}
            </p>
          ) : (
            <p id={helperId} className={CHOICE_HELPER_CLASSES}>
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function RadioControl({
  props,
  forwardedRef
}: {
  props: RadioChoiceProps;
  forwardedRef?: Ref<HTMLInputElement>;
}) {
  const {
    type: _type,
    checked,
    defaultChecked,
    onChange,
    label,
    description,
    disabled = false,
    required,
    name,
    value,
    id,
    className,
    wrapperClassName,
    style,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy
  } = props;

  const { styleProps } = extractStyleProps(props as unknown as Record<string, unknown>);
  const mergedStyle = resolveStyleProps(styleProps, style);

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = `${inputId}-desc`;
  const describedBy =
    [ariaDescribedBy, description ? descId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.currentTarget.checked, event);
  };

  return (
    <div className={cn(CHOICE_WRAPPER_CLASSES, wrapperClassName)} style={mergedStyle}>
      <label
        htmlFor={inputId}
        className={cn(
          CHOICE_ROW_LABEL_CLASSES,
          disabled && CHOICE_DISABLED_LABEL_CLASSES
        )}
      >
        <input
          ref={forwardedRef}
          id={inputId}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          onChange={handleChange}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          className={cn("sr-only peer", className)}
        />
        <span aria-hidden="true" className={CHOICE_RADIO_CIRCLE_CLASSES}>
          <span className={CHOICE_RADIO_DOT_CLASSES} />
        </span>

        {(label || description) && (
          <span className={CHOICE_TEXT_GROUP_CLASSES}>
            {label && (
              <span className={CHOICE_LABEL_TEXT_CLASSES}>
                {label}
                {required && (
                  <span aria-hidden="true" className="text-danger ml-0.5">
                    *
                  </span>
                )}
              </span>
            )}
            {description && (
              <span id={descId} className={CHOICE_DESCRIPTION_CLASSES}>
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    </div>
  );
}

/**
 * Accessible `Choice` component supporting `checkbox` and `radio` controls.
 */
export const Choice = forwardRef<HTMLInputElement, ChoiceProps>(function Choice(
  props,
  ref
) {
  if (props.type === "checkbox") {
    return <CheckboxControl props={props} forwardedRef={ref} />;
  }

  return <RadioControl props={props} forwardedRef={ref} />;
});

Choice.displayName = "Choice";
