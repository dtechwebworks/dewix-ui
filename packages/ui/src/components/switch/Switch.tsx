import {
  forwardRef,
  useId,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  SWITCH_DESCRIPTION_CLASSES,
  SWITCH_DISABLED_LABEL_CLASSES,
  SWITCH_ICON_SIZE_CLASSES,
  SWITCH_LABEL_TEXT_CLASSES,
  SWITCH_LOADING_LABEL_CLASSES,
  SWITCH_PLACEMENT_CLASSES,
  SWITCH_READONLY_LABEL_CLASSES,
  SWITCH_ROW_LABEL_BASE_CLASSES,
  SWITCH_TEXT_GROUP_CLASSES,
  SWITCH_THUMB_BASE_CLASSES,
  SWITCH_THUMB_SIZE_CLASSES,
  SWITCH_THUMB_TRANSLATE_ON_TRACK,
  SWITCH_TRACK_BASE_CLASSES,
  SWITCH_TRACK_SIZE_CLASSES,
  SWITCH_VARIANT_COLOR_CLASSES,
  SWITCH_WRAPPER_CLASSES
} from "./Switch.styles.js";
import type { SwitchProps } from "./Switch.types.js";

function SwitchSpinner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("animate-spin shrink-0", className)}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

/**
 * Accessible, configurable toggle switch built on a native `<input type="checkbox" role="switch">`.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    variant = "solid",
    size = "md",
    colorScheme = "primary",
    labelPlacement = "right",
    label,
    description,
    checked,
    defaultChecked,
    onChange,
    onClick,
    onKeyDown,
    disabled = false,
    readOnly = false,
    loading = false,
    required,
    name,
    value,
    id,
    className,
    wrapperClassName,
    style,
    checkedIcon,
    uncheckedIcon,
    "aria-describedby": ariaDescribedBy,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = `${inputId}-desc`;
  const describedBy =
    [ariaDescribedBy, description ? descId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const isNonInteractive = disabled || readOnly || loading;

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    if (readOnly || loading) {
      event.preventDefault();
    }
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((readOnly || loading) && event.key === " ") {
      event.preventDefault();
    }
    onKeyDown?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isNonInteractive) {
      event.preventDefault();
      return;
    }
    onChange?.(event.currentTarget.checked, event);
  };

  const { styleProps, restProps } = extractStyleProps(rest);
  const mergedStyle = resolveStyleProps(styleProps, style);

  return (
    <div
      className={cn(SWITCH_WRAPPER_CLASSES, wrapperClassName)}
      style={mergedStyle}
    >
      <label
        htmlFor={inputId}
        className={cn(
          SWITCH_ROW_LABEL_BASE_CLASSES,
          SWITCH_PLACEMENT_CLASSES[labelPlacement],
          disabled && SWITCH_DISABLED_LABEL_CLASSES,
          !disabled && loading && SWITCH_LOADING_LABEL_CLASSES,
          !disabled && !loading && readOnly && SWITCH_READONLY_LABEL_CLASSES
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          aria-describedby={describedBy}
          className={cn("sr-only peer", className)}
          {...restProps}
          aria-readonly={readOnly ? "true" : restProps["aria-readonly"]}
          aria-disabled={loading ? "true" : restProps["aria-disabled"]}
          aria-busy={loading ? "true" : restProps["aria-busy"]}
        />
        <span
          aria-hidden="true"
          className={cn(
            SWITCH_TRACK_BASE_CLASSES,
            SWITCH_TRACK_SIZE_CLASSES[size],
            SWITCH_THUMB_TRANSLATE_ON_TRACK[size],
            SWITCH_VARIANT_COLOR_CLASSES[variant][colorScheme]
          )}
        >
          <span
            className={cn(
              SWITCH_THUMB_BASE_CLASSES,
              SWITCH_THUMB_SIZE_CLASSES[size]
            )}
          >
            {loading ? (
              <SwitchSpinner className={SWITCH_ICON_SIZE_CLASSES[size]} />
            ) : (
              <>
                {checkedIcon && (
                  <span
                    className={cn(
                      "switch-icon-checked items-center justify-center",
                      SWITCH_ICON_SIZE_CLASSES[size]
                    )}
                  >
                    {checkedIcon}
                  </span>
                )}
                {uncheckedIcon && (
                  <span
                    className={cn(
                      "switch-icon-unchecked items-center justify-center",
                      SWITCH_ICON_SIZE_CLASSES[size]
                    )}
                  >
                    {uncheckedIcon}
                  </span>
                )}
              </>
            )}
          </span>
        </span>

        {loading && <span className="sr-only">Loading</span>}

        {(label || description) && (
          <span className={SWITCH_TEXT_GROUP_CLASSES}>
            {label && (
              <span className={SWITCH_LABEL_TEXT_CLASSES[size]}>
                {label}
                {required && (
                  <span aria-hidden="true" className="text-danger ml-0.5">
                    *
                  </span>
                )}
              </span>
            )}
            {description && (
              <span id={descId} className={SWITCH_DESCRIPTION_CLASSES}>
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    </div>
  );
});

Switch.displayName = "Switch";
