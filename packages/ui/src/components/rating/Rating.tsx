import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  ratingErrorClasses,
  ratingGroupClasses,
  ratingHelperClasses,
  ratingIconSizeClasses,
  ratingLabelClasses,
  ratingNumericSizeClasses,
  ratingRootClasses,
} from "./Rating.styles.js";
import type {
  RatingPrecision,
  RatingProps,
  RatingVariant,
} from "./Rating.types.js";

function getPrecisionStep(precision: RatingPrecision): number {
  if (precision === "quarter") return 0.25;
  if (precision === "half") return 0.5;
  return 1;
}

function clampRating(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value * 100) / 100));
}

function StarSvg({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.46l-5.87 3.08 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z" />
    </svg>
  );
}

function HeartSvg({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 20.5l-1.45-1.32C5.4 14.56 2 11.48 2 7.7 2 4.62 4.42 2.2 7.5 2.2c1.74 0 3.41.81 4.5 2.09C13.09 3.01 14.76 2.2 16.5 2.2 19.58 2.2 22 4.62 22 7.7c0 3.78-3.4 6.86-8.55 11.49L12 20.5z" />
    </svg>
  );
}

function CircleSvg({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function DefaultVariantIcon({
  variant,
  className,
}: {
  variant: RatingVariant;
  className?: string;
}) {
  if (variant === "heart") return <HeartSvg className={className} />;
  if (variant === "circle") return <CircleSvg className={className} />;
  return <StarSvg className={className} />;
}

export const Rating = forwardRef<HTMLDivElement, RatingProps>(
  function Rating(props, forwardedRef) {
    const {
      value: controlledValue,
      defaultValue = 0,
      onChange,
      onHoverChange,
      max: rawMax = 5,
      precision = "full",
      readOnly = false,
      disabled = false,
      allowClear = false,
      size = "md",
      variant = "star",
      activeColor,
      inactiveColor,
      icon,
      renderIcon,
      label,
      helperText,
      error,
      showValue = false,
      showCount = false,
      count,
      name,
      gap = "0.25rem",
      className,
      style,
      id: providedId,
      "aria-label": ariaLabel = "Rating",
      "aria-describedby": consumerDescribedBy,
      ...restProps
    } = props;

    const max = Math.max(1, Math.floor(rawMax));
    const precisionStep = getPrecisionStep(precision);

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-rating-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<number>(() =>
      clampRating(defaultValue, max)
    );
    const currentValue = clampRating(
      isControlled ? controlledValue : uncontrolledValue,
      max
    );

    const [hoverValue, setHoverValue] = useState<number | null>(null);
    const displayValue = hoverValue !== null ? hoverValue : currentValue;
    const isInteractive = !disabled && !readOnly;

    const commitValue = useCallback(
      (next: number) => {
        if (!isInteractive) return;
        const clamped = clampRating(next, max);
        if (!isControlled) {
          setUncontrolledValue(clamped);
        }
        onChange?.(clamped);
      },
      [isInteractive, max, isControlled, onChange]
    );

    const computePointerValue = (
      index: number,
      clientX: number,
      el: HTMLElement
    ): number => {
      if (precision === "full" || variant === "numeric") {
        return index + 1;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return index + 1;
      const ratio = Math.min(1, Math.max(0.01, (clientX - rect.left) / rect.width));
      const fraction = Math.min(
        1,
        Math.ceil(ratio / precisionStep) * precisionStep
      );
      return clampRating(index + fraction, max);
    };

    const handleItemMouseMove = (
      index: number,
      e: MouseEvent<HTMLButtonElement>
    ) => {
      if (!isInteractive) return;
      const next = computePointerValue(index, e.clientX, e.currentTarget);
      if (hoverValue !== next) {
        setHoverValue(next);
        onHoverChange?.(next);
      }
    };

    const handleGroupMouseLeave = () => {
      if (!isInteractive) return;
      if (hoverValue !== null) {
        setHoverValue(null);
        onHoverChange?.(null);
      }
    };

    const handleItemClick = (
      index: number,
      e: MouseEvent<HTMLButtonElement>
    ) => {
      if (!isInteractive) return;
      const next = computePointerValue(index, e.clientX, e.currentTarget);
      if (allowClear && next === currentValue) {
        commitValue(0);
      } else {
        commitValue(next);
      }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (!isInteractive) return;
      let next: number | null = null;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowUp":
          next = clampRating(currentValue + precisionStep, max);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          next = clampRating(
            Math.max(
              allowClear ? 0 : precisionStep,
              currentValue - precisionStep
            ),
            max
          );
          break;
        case "Home":
          next = allowClear ? 0 : precisionStep;
          break;
        case "End":
          next = max;
          break;
        default:
          return;
      }
      e.preventDefault();
      commitValue(next);
    };

    const resolvedActiveColor =
      activeColor ??
      (styleProps.color as string | undefined) ??
      (variant === "heart"
        ? "var(--dewix-color-danger, #ef4444)"
        : "var(--dewix-color-warning, #f59e0b)");
    const resolvedInactiveColor =
      inactiveColor ?? "var(--dewix-color-border, #d1d5db)";

    const describedBy =
      [
        consumerDescribedBy,
        errorMessage ? errorId : null,
        !errorMessage && helperText ? helperId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(styleProps, style);

    return (
      <div
        ref={forwardedRef}
        className={cn(
          ratingRootClasses,
          disabled && "opacity-50 pointer-events-none",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <div id={labelId} className={ratingLabelClasses}>
            {label}
          </div>
        )}

        <div className="inline-flex items-center gap-2">
          <div
            role={readOnly ? "img" : "slider"}
            tabIndex={isInteractive ? 0 : -1}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : ariaLabel}
            aria-valuemin={readOnly ? undefined : 0}
            aria-valuemax={readOnly ? undefined : max}
            aria-valuenow={readOnly ? undefined : currentValue}
            aria-valuetext={`${currentValue} out of ${max}`}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            onMouseLeave={handleGroupMouseLeave}
            onKeyDown={handleKeyDown}
            className={cn(ratingGroupClasses)}
            style={{ gap }}
          >
            {Array.from({ length: max }, (_, idx) => {
              const itemValue = idx + 1;
              const fillRatio = Math.min(
                1,
                Math.max(0, displayValue - idx)
              );
              const isActive = fillRatio > 0;
              const isHovered = hoverValue !== null && hoverValue > idx;

              if (variant === "numeric") {
                const isSelected = Math.ceil(displayValue) === itemValue && displayValue > 0;
                return (
                  <button
                    key={itemValue}
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-hidden="true"
                    onMouseMove={(e) => handleItemMouseMove(idx, e)}
                    onClick={(e) => handleItemClick(idx, e)}
                    className={cn(
                      "inline-flex items-center justify-center rounded-[var(--dewix-radius-sm,0.25rem)] border font-semibold transition-colors",
                      ratingNumericSizeClasses[size],
                      isInteractive && "cursor-pointer",
                      isSelected
                        ? "border-transparent text-[color:var(--dewix-color-primary-foreground,#ffffff)]"
                        : "border-[color:var(--dewix-color-border,#d1d5db)] bg-[color:var(--dewix-color-background,#ffffff)] text-[color:var(--dewix-color-text,#111827)]"
                    )}
                    style={
                      isSelected
                        ? {
                            background:
                              activeColor ??
                              (styleProps.color as string | undefined) ??
                              "var(--dewix-color-primary, #2563eb)",
                          }
                        : undefined
                    }
                  >
                    {itemValue}
                  </button>
                );
              }

              const iconNode = renderIcon ? (
                renderIcon({
                  index: idx,
                  value: itemValue,
                  fillRatio,
                  isActive,
                  isHovered,
                })
              ) : icon ? (
                icon
              ) : (
                <DefaultVariantIcon
                  variant={variant}
                  className={ratingIconSizeClasses[size]}
                />
              );

              return (
                <button
                  key={itemValue}
                  type="button"
                  tabIndex={-1}
                  disabled={disabled}
                  aria-hidden="true"
                  onMouseMove={(e) => handleItemMouseMove(idx, e)}
                  onClick={(e) => handleItemClick(idx, e)}
                  className={cn(
                    "relative inline-flex items-center justify-center bg-transparent p-0 border-0 transition-transform duration-100",
                    isInteractive && "cursor-pointer hover:scale-110"
                  )}
                >
                  {/* Inactive base layer */}
                  <span
                    className="inline-flex"
                    style={{ color: resolvedInactiveColor }}
                  >
                    {iconNode}
                  </span>

                  {/* Active clipped layer for full/half/quarter precision */}
                  {fillRatio > 0 && (
                    <span
                      className="pointer-events-none absolute inset-y-0 left-0 inline-flex overflow-hidden"
                      style={{
                        width: `${fillRatio * 100}%`,
                        color: resolvedActiveColor,
                      }}
                    >
                      {iconNode}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {(showValue || (showCount && typeof count === "number")) && (
            <div className="inline-flex items-center gap-1.5 text-sm text-[color:var(--dewix-color-text-muted,#6b7280)] tabular-nums">
              {showValue && (
                <span className="font-medium text-[color:var(--dewix-color-text,#111827)]">
                  {currentValue}
                </span>
              )}
              {showCount && typeof count === "number" && (
                <span>({count})</span>
              )}
            </div>
          )}
        </div>

        {name && <input type="hidden" name={name} value={currentValue} />}

        {errorMessage ? (
          <div id={errorId} role="alert" className={ratingErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={ratingHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
