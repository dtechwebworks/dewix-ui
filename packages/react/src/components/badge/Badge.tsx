import { forwardRef } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  BADGE_BASE_CLASSES,
  BADGE_BLOCK_CLASSES,
  BADGE_DISABLED_CLASSES,
  BADGE_DOT_COLOR_CLASSES,
  BADGE_DOT_SIZE_CLASSES,
  BADGE_ICON_SIZE_CLASSES,
  BADGE_INLINE_CLASSES,
  BADGE_RADIUS_CLASSES,
  BADGE_REMOVE_BUTTON_CLASSES,
  BADGE_SIZE_CLASSES,
  BADGE_VARIANT_COLOR_CLASSES
} from "./Badge.styles.js";
import type {
  BadgeColorScheme,
  BadgeProps,
  BadgeRadius,
  BadgeStatus
} from "./Badge.types.js";

const PRESET_RADII = new Set<string>(["sm", "md", "lg", "full"]);

const STATUS_TO_COLOR_SCHEME: Record<BadgeStatus, BadgeColorScheme> = {
  success: "success",
  error: "danger",
  warning: "warning",
  info: "info",
  pending: "neutral"
};

/**
 * Theme-aware `Badge` component for status indicators, labels, and removable tags.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = "soft",
    colorScheme,
    status,
    size = "md",
    radius = "full",
    startIcon,
    endIcon,
    dot,
    onRemove,
    removeLabel,
    disabled = false,
    block = false,
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const resolvedScheme: BadgeColorScheme =
    colorScheme ?? (status ? STATUS_TO_COLOR_SCHEME[status] : "primary");
  const showDot = dot ?? variant === "dot";
  const resolvedRemoveLabel =
    removeLabel ??
    (typeof children === "string" && children.trim().length > 0
      ? `Remove ${children}`
      : "Remove");

  const isPresetRadius = typeof radius === "string" && PRESET_RADII.has(radius);
  const { styleProps, restProps } = extractStyleProps(rest);
  const mergedStyle = resolveStyleProps(
    {
      ...styleProps,
      ...(isPresetRadius ? {} : { radius })
    },
    style
  );

  return (
    <span
      ref={ref}
      style={mergedStyle}
      className={cn(
        BADGE_BASE_CLASSES,
        block ? BADGE_BLOCK_CLASSES : BADGE_INLINE_CLASSES,
        BADGE_SIZE_CLASSES[size],
        isPresetRadius ? BADGE_RADIUS_CLASSES[radius as BadgeRadius] : undefined,
        BADGE_VARIANT_COLOR_CLASSES[variant][resolvedScheme],
        disabled && BADGE_DISABLED_CLASSES,
        className
      )}
      {...restProps}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn(
            BADGE_DOT_SIZE_CLASSES[size],
            BADGE_DOT_COLOR_CLASSES[resolvedScheme]
          )}
        />
      )}
      {startIcon && (
        <span aria-hidden="true" className={BADGE_ICON_SIZE_CLASSES[size]}>
          {startIcon}
        </span>
      )}
      <span>{children}</span>
      {endIcon && (
        <span aria-hidden="true" className={BADGE_ICON_SIZE_CLASSES[size]}>
          {endIcon}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label={resolvedRemoveLabel}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              onRemove();
            }
          }}
          className={BADGE_REMOVE_BUTTON_CLASSES}
        >
          <svg
            aria-hidden="true"
            className="h-2.5 w-2.5"
            viewBox="0 0 12 12"
            fill="none"
          >
            <path
              d="M3 3l6 6M9 3l-6 6"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </span>
  );
});

Badge.displayName = "Badge";
