import { forwardRef, type MouseEvent } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  BUTTON_BASE_CLASSES,
  BUTTON_SIZE_CLASSES,
  BUTTON_VARIANT_CLASSES
} from "./Button.styles.js";
import type { ButtonProps } from "./Button.types.js";

function LoadingSpinner() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 animate-spin shrink-0"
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
 * Accessible, theme-driven button component supporting variants, sizes, and loading state.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled = false,
      type = "button",
      className,
      style,
      children,
      onClick,
      ...rest
    },
    ref
  ) {
    const isBlocked = disabled || loading;
    const { styleProps, restProps } = extractStyleProps(rest);
    const mergedStyle = resolveStyleProps(styleProps, style);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isBlocked) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        style={mergedStyle}
        className={cn(
          BUTTON_BASE_CLASSES,
          BUTTON_VARIANT_CLASSES[variant],
          BUTTON_SIZE_CLASSES[size],
          fullWidth && "w-full",
          className
        )}
        {...restProps}
        aria-disabled={loading ? "true" : restProps["aria-disabled"]}
        aria-busy={loading ? "true" : restProps["aria-busy"]}
      >
        {loading && <LoadingSpinner />}
        {loading && <span className="sr-only">Loading</span>}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
